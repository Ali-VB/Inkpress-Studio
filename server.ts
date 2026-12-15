import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '30mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in environment secrets.'),
      { statusCode: 400 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 120_000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function extractApiError(err: unknown): { status: number; message: string; code?: string } {
  const anyErr = err as {
    status?: number;
    statusCode?: number;
    message?: string;
    error?: { code?: number; message?: string; status?: string };
  };
  const status = anyErr?.statusCode || anyErr?.status || anyErr?.error?.code || 500;
  const message =
    anyErr?.error?.message ||
    anyErr?.message ||
    'An unexpected error occurred while calling Gemini API.';
  const code = anyErr?.error?.status;
  return {
    status: typeof status === 'number' && status >= 400 && status < 600 ? status : 500,
    message,
    code,
  };
}

const storyResponseSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Catchy comic book title in the requested story language.' },
    subtitle: { type: 'string', description: 'Short evocative subtitle or issue tagline in the requested story language.' },
    synopsis: { type: 'string', description: '2-3 sentence summary of the story arc in the requested story language.' },
    characters: {
      type: 'array',
      description: 'Main recurring characters with consistent visual descriptions for illustration.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Character name in the requested story language.' },
          visualDescription: {
            type: 'string',
            description:
              'Detailed visual description in English (age, clothing, hair, distinctive colors/accessories) so every panel draws the exact same character.',
          },
        },
        required: ['name', 'visualDescription'],
      },
    },
    pages: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pageNumber: { type: 'integer' },
          layout: {
            type: 'string',
            enum: ['2x2', '3-row', 'hero-top'],
          },
          panels: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                panelNumber: { type: 'integer' },
                shotType: {
                  type: 'string',
                  description: 'Camera framing in English, e.g. Wide Establishing Shot, Medium Action Shot, Dramatic Close-Up, Over-the-Shoulder.',
                },
                scenePrompt: {
                  type: 'string',
                  description:
                    'Detailed visual illustration description in English specifying character poses, expressions, setting, props, and lighting. Must NOT mention speech bubbles or text.',
                },
                caption: {
                  type: 'string',
                  description: 'Optional concise narrative caption box text in the requested story language (max 14 words). Empty string if none.',
                },
                captionPosition: {
                  type: 'string',
                  enum: ['top', 'bottom'],
                },
                bubbles: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      speaker: { type: 'string', description: 'Speaker name in the requested story language.' },
                      text: {
                        type: 'string',
                        description: 'Natural, punchy comic dialogue or thought in the requested story language (max 16 words per bubble).',
                      },
                      type: {
                        type: 'string',
                        enum: ['speech', 'thought', 'shout'],
                      },
                      position: {
                        type: 'string',
                        enum: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
                      },
                    },
                    required: ['speaker', 'text', 'type', 'position'],
                  },
                },
              },
              required: ['panelNumber', 'shotType', 'scenePrompt', 'caption', 'captionPosition', 'bubbles'],
            },
          },
        },
        required: ['pageNumber', 'layout', 'panels'],
      },
    },
  },
  required: ['title', 'subtitle', 'synopsis', 'characters', 'pages'],
};

function sanitizeJsonText(raw?: string): string {
  if (!raw) return '{}';
  let cleaned = raw.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }
  return cleaned;
}

function hydrateStoryIds(parsed: Record<string, unknown>, fallbackMeta: {
  subject: string;
  language: 'en' | 'fa';
  styleId: string;
  toneId: string;
  pageCount: number;
  panelsPerPage: number;
}) {
  const characters = Array.isArray(parsed.characters)
    ? parsed.characters.map((c: Record<string, unknown>, idx: number) => ({
        id: `char-${idx + 1}`,
        name: String(c.name || `Character ${idx + 1}`),
        visualDescription: String(c.visualDescription || ''),
      }))
    : [];

  const pages = Array.isArray(parsed.pages)
    ? parsed.pages.map((p: Record<string, unknown>, pIdx: number) => {
        const rawPanels = Array.isArray(p.panels) ? p.panels : [];
        const panels = rawPanels.map((pan: Record<string, unknown>, panIdx: number) => {
          const rawBubbles = Array.isArray(pan.bubbles) ? pan.bubbles : [];
          return {
            id: `p${pIdx + 1}-pan${panIdx + 1}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            panelNumber: Number(pan.panelNumber) || panIdx + 1,
            shotType: String(pan.shotType || 'Medium Shot'),
            scenePrompt: String(pan.scenePrompt || ''),
            caption: pan.caption ? String(pan.caption) : '',
            captionPosition: pan.captionPosition === 'bottom' ? 'bottom' : 'top',
            bubbles: rawBubbles.map((b: Record<string, unknown>, bIdx: number) => ({
              id: `b-${pIdx + 1}-${panIdx + 1}-${bIdx + 1}-${Math.random().toString(36).slice(2, 6)}`,
              speaker: String(b.speaker || ''),
              text: String(b.text || ''),
              type: b.type === 'thought' || b.type === 'shout' ? b.type : 'speech',
              position:
                b.position === 'top-right' ||
                b.position === 'bottom-left' ||
                b.position === 'bottom-right'
                  ? b.position
                  : 'top-left',
            })),
            imageDataUrl: undefined as string | undefined,
          };
        });

        let layout: '2x2' | '3-row' | 'hero-top' = '2x2';
        if (panels.length === 3) {
          layout = p.layout === 'hero-top' ? 'hero-top' : '3-row';
        } else if (panels.length === 4) {
          layout = '2x2';
        } else if (p.layout === '3-row' || p.layout === 'hero-top' || p.layout === '2x2') {
          layout = p.layout;
        }

        return {
          id: `page-${pIdx + 1}`,
          pageNumber: Number(p.pageNumber) || pIdx + 1,
          layout,
          panels,
        };
      })
    : [];

  return {
    id: `comic-${Date.now()}`,
    title: String(parsed.title || 'Untitled Comic'),
    subtitle: String(parsed.subtitle || ''),
    subject: fallbackMeta.subject,
    language: fallbackMeta.language,
    styleId: fallbackMeta.styleId,
    toneId: fallbackMeta.toneId,
    pageCount: pages.length || fallbackMeta.pageCount,
    panelsPerPage: fallbackMeta.panelsPerPage,
    synopsis: String(parsed.synopsis || ''),
    characters,
    pages,
    coverImageDataUrl: undefined as string | undefined,
  };
}

app.post('/api/story/generate', async (req, res) => {
  try {
    const {
      subject,
      pageCount = 2,
      panelsPerPage = 4,
      styleId = 'ligne-claire',
      styleName = 'Ligne Claire',
      toneId = 'adventure',
      toneName = 'Adventure',
      language = 'en',
      additionalNotes = '',
    } = req.body ?? {};

    if (!subject || typeof subject !== 'string' || !subject.trim()) {
      res.status(400).json({ error: 'Please provide a comic subject or story idea.' });
      return;
    }

    const clampedPages = Math.min(20, Math.max(1, Number(pageCount) || 2));
    const clampedPanels = Math.min(4, Math.max(2, Number(panelsPerPage) || 4));
    const targetLangLabel =
      language === 'fa'
        ? 'Persian (Farsi, natural fluent Persian script فارسی)'
        : 'English';

    const ai = getGeminiClient();

    const firstBatchCount = Math.min(6, clampedPages);

    const firstPrompt = `Create ${
      clampedPages > firstBatchCount
        ? `pages 1 through ${firstBatchCount} of a ${clampedPages}-page`
        : `a complete, visually vivid ${clampedPages}-page`
    } comic book script with exactly ${clampedPanels} panels per page.

Subject / Premise: ${subject.trim()}
Art Style: ${styleName}
Story Tone / Genre: ${toneName}
Story & Dialogue Language: ${targetLangLabel}
${additionalNotes ? `Additional Creator Notes: ${additionalNotes}` : ''}

Strict Requirements:
1. Write "title", "subtitle", "synopsis", "characters[].name", "panels[].caption", "panels[].bubbles[].speaker", and "panels[].bubbles[].text" in ${targetLangLabel}.
2. Keep "characters[].visualDescription", "panels[].shotType", and "panels[].scenePrompt" in clear, descriptive ENGLISH so the illustration generator creates consistent art.
3. Each panel should have 1 to 2 short, punchy speech/thought/shout bubbles (max 14 words per bubble) and an optional crisp narrative caption where it strengthens pacing.
4. ${
      clampedPages > firstBatchCount
        ? `Plan the full ${clampedPages}-page story arc in "synopsis" and deliver pages 1 to ${firstBatchCount} now (rising action will continue in subsequent pages).`
        : `Make sure panel-to-panel pacing builds a satisfying beginning, rising action, climax, and ending across the ${clampedPages} pages.`
    }
5. Layout hint: use "2x2" when panelsPerPage is 4, or "hero-top" / "3-row" when panelsPerPage is 3 or 2.
6. In "scenePrompt", NEVER mention text, letters, captions, or speech bubbles—describe only the visual scene, character appearance, posture, expression, environment, and lighting.`;

    const firstInteraction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: firstPrompt,
      system_instruction:
        'You are an acclaimed comic book writer and storyboard director fluent in both English and Persian (Farsi). You craft tightly paced graphic novel scripts with memorable dialogue and crystal-clear visual scene directions.',
      generation_config: { thinking_level: clampedPages > 6 ? 'low' : 'medium' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: storyResponseSchema,
      },
      store: false,
    });

    const parsed = JSON.parse(sanitizeJsonText(firstInteraction.output_text));
    const allRawPages: Array<Record<string, unknown>> = Array.isArray(parsed.pages)
      ? [...parsed.pages]
      : [];

    // Generate remaining pages in chunks of 6 if clampedPages > 6
    let nextStart = allRawPages.length + 1;
    while (nextStart <= clampedPages) {
      const batchEnd = Math.min(clampedPages, nextStart + 5);
      const batchCount = batchEnd - nextStart + 1;
      const lastTwoPagesSummary = allRawPages
        .slice(-2)
        .map((pg) => `Page ${pg.pageNumber}: ${JSON.stringify(pg.panels).slice(0, 500)}`)
        .join('\n');

      const contPrompt = `Continue the comic book script "${parsed.title}" for pages ${nextStart} through ${batchEnd} (out of ${clampedPages} total pages), with ${clampedPanels} panels per page.

Full Synopsis: ${parsed.synopsis}
Characters: ${JSON.stringify(parsed.characters)}
Tone / Genre: ${toneName}
Story & Dialogue Language: ${targetLangLabel}
Recent Story Beat:
${lastTwoPagesSummary}

Requirements:
1. Generate ONLY pages ${nextStart} to ${batchEnd} (${batchCount} pages total, numbered ${nextStart}..${batchEnd}) inside the "pages" array.
2. ${
        batchEnd === clampedPages
          ? 'Bring the story to a satisfying climax and resolution on the final page.'
          : 'Continue escalating the story toward the eventual finale on page ' + clampedPages + '.'
      }
3. Write captions and speech bubbles in ${targetLangLabel}; keep "scenePrompt" and "shotType" in English with zero mention of text or bubbles.`;

      const contInteraction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: contPrompt,
        system_instruction:
          'You are an acclaimed comic book writer continuing a multi-page graphic novel seamlessly with consistent characters and pacing.',
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: storyResponseSchema,
        },
        store: false,
      });

      const contParsed = JSON.parse(sanitizeJsonText(contInteraction.output_text));
      const contPages: Array<Record<string, unknown>> = Array.isArray(contParsed.pages)
        ? contParsed.pages
        : [];
      if (contPages.length === 0) break;

      contPages.forEach((pg, idx) => {
        allRawPages.push({
          ...pg,
          pageNumber: nextStart + idx,
        });
      });
      nextStart = allRawPages.length + 1;
    }

    parsed.pages = allRawPages.slice(0, clampedPages);
    const comic = hydrateStoryIds(parsed, {
      subject: subject.trim(),
      language: language === 'fa' ? 'fa' : 'en',
      styleId,
      toneId,
      pageCount: clampedPages,
      panelsPerPage: clampedPanels,
    });

    res.json({ comic });
  } catch (err) {
    const apiErr = extractApiError(err);
    res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
  }
});

app.post('/api/story/revise', async (req, res) => {
  try {
    const { comic, revisionPrompt, targetToneName, targetLanguage } = req.body ?? {};
    if (!comic || !revisionPrompt || typeof revisionPrompt !== 'string') {
      res.status(400).json({ error: 'Comic script and revision prompt are required.' });
      return;
    }

    const lang = targetLanguage === 'fa' ? 'fa' : 'en';
    const targetLangLabel =
      lang === 'fa'
        ? 'Persian (Farsi, natural fluent Persian script فارسی)'
        : 'English';

    const compactScript = {
      title: comic.title,
      subtitle: comic.subtitle,
      synopsis: comic.synopsis,
      characters: (comic.characters || []).map((c: { name: string; visualDescription: string }) => ({
        name: c.name,
        visualDescription: c.visualDescription,
      })),
      pages: (comic.pages || []).map((p: { pageNumber: number; layout: string; panels: Array<{ panelNumber: number; shotType: string; scenePrompt: string; caption?: string; captionPosition?: string; bubbles: Array<{ speaker: string; text: string; type: string; position: string }> }> }) => ({
        pageNumber: p.pageNumber,
        layout: p.layout,
        panels: (p.panels || []).map((pan) => ({
          panelNumber: pan.panelNumber,
          shotType: pan.shotType,
          scenePrompt: pan.scenePrompt,
          caption: pan.caption || '',
          captionPosition: pan.captionPosition || 'top',
          bubbles: pan.bubbles || [],
        })),
      })),
    };

    const ai = getGeminiClient();

    const toneLabel =
      typeof targetToneName === 'string' && targetToneName.trim()
        ? targetToneName.trim()
        : comic.toneId || 'Creative';

    const prompt = `Revise the following comic book script according to the creator's instructions.

Creator Revision Prompt: "${revisionPrompt.trim()}"
Target Tone / Genre: ${toneLabel}
Target Output Language for Title, Synopsis, Captions & Bubbles: ${targetLangLabel}

Current Script JSON:
${JSON.stringify(compactScript)}

Rules:
1. Keep the exact same number of pages (${compactScript.pages.length}) and panels per page unless the revision explicitly changes pacing.
2. Output "title", "subtitle", "synopsis", "characters[].name", "panels[].caption", "panels[].bubbles[].speaker", and "panels[].bubbles[].text" in ${targetLangLabel}.
3. Keep "characters[].visualDescription", "panels[].shotType", and "panels[].scenePrompt" in descriptive ENGLISH without mentioning text or speech bubbles.
4. Reflect the requested tone, plot edits, character changes, or dialogue adjustments thoroughly across every affected panel.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are an expert comic book editor and bilingual English/Persian script doctor. Preserve visual continuity while skillfully reshaping tone, pacing, and dialogue.',
      generation_config: {
        thinking_level: compactScript.pages.length > 6 ? 'low' : 'medium',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: storyResponseSchema,
      },
      store: false,
    });

    const jsonText = sanitizeJsonText(interaction.output_text);
    const parsed = JSON.parse(jsonText);

    // Preserve existing generated images if user only edited dialogue/tone without asking for full visual reset,
    // OR let frontend decide whether to keep/regenerate images. We preserve existing imageDataUrl by panel index!
    const revised = hydrateStoryIds(parsed, {
      subject: comic.subject || '',
      language: lang,
      styleId: comic.styleId || 'ligne-claire',
      toneId: comic.toneId || 'adventure',
      pageCount: comic.pageCount || compactScript.pages.length,
      panelsPerPage: comic.panelsPerPage || 4,
    });

    revised.id = comic.id;
    revised.coverImageDataUrl = comic.coverImageDataUrl;
    revised.pages = revised.pages.map((newPage, pIdx) => {
      const oldPage = comic.pages?.[pIdx];
      return {
        ...newPage,
        panels: newPage.panels.map((newPan, panIdx) => ({
          ...newPan,
          imageDataUrl: oldPage?.panels?.[panIdx]?.imageDataUrl,
        })),
      };
    });

    res.json({ comic: revised });
  } catch (err) {
    const apiErr = extractApiError(err);
    res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
  }
});

app.post('/api/panel/generate', async (req, res) => {
  try {
    const {
      scenePrompt,
      stylePrompt,
      characters = [],
      shotType = 'Medium Shot',
      aspectRatio = '4:3',
    } = req.body ?? {};

    if (!scenePrompt || typeof scenePrompt !== 'string') {
      res.status(400).json({ error: 'Panel scene prompt is required.' });
      return;
    }

    const ai = getGeminiClient();

    const charContext =
      Array.isArray(characters) && characters.length > 0
        ? `Recurring Characters (maintain exact visual consistency):\n${characters
            .map((c: { name: string; visualDescription: string }) => `- ${c.name}: ${c.visualDescription}`)
            .join('\n')}`
        : '';

    const fullPrompt = `Art Style: ${stylePrompt || 'Classic Franco-Belgian Ligne Claire comic illustration, crisp ink lines, vibrant colors.'}
Camera Shot: ${shotType}
${charContext}

Scene Description: ${scenePrompt}

CRITICAL VISUAL RULES:
- Produce a single full-bleed comic panel illustration filling the entire frame.
- Do NOT draw panel borders or split frames.
- Do NOT include ANY text, speech bubbles, thought clouds, sound effects, captions, watermarks, or written letters anywhere in the artwork.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input: fullPrompt,
      response_format: {
        type: 'image',
        aspect_ratio: aspectRatio,
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({ error: 'The image model did not return an illustration for this panel.' });
      return;
    }

    const mimeType = img.mime_type || 'image/png';
    res.json({ imageDataUrl: `data:${mimeType};base64,${img.data}` });
  } catch (err) {
    const apiErr = extractApiError(err);
    res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
  }
});

app.post('/api/cover/generate', async (req, res) => {
  try {
    const { title, synopsis, stylePrompt, characters = [] } = req.body ?? {};
    if (!synopsis && !title) {
      res.status(400).json({ error: 'Story title or synopsis is required for cover artwork.' });
      return;
    }

    const ai = getGeminiClient();
    const charContext =
      Array.isArray(characters) && characters.length > 0
        ? `Main Characters:\n${characters
            .map((c: { name: string; visualDescription: string }) => `- ${c.name}: ${c.visualDescription}`)
            .join('\n')}`
        : '';

    const prompt = `Dramatic graphic novel cover key art illustration (artwork only, zero text).
Art Style: ${stylePrompt || 'Clean editorial comic illustration'}
${charContext}
Story Concept: ${synopsis || title}

CRITICAL: Leave clean sky or atmospheric negative space in the upper third for typography overlay. Do NOT render any title text, logos, letters, or speech bubbles in the image.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input: prompt,
      response_format: {
        type: 'image',
        aspect_ratio: '3:4',
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      res.status(502).json({ error: 'No cover illustration returned.' });
      return;
    }

    const mimeType = img.mime_type || 'image/png';
    res.json({ imageDataUrl: `data:${mimeType};base64,${img.data}` });
  } catch (err) {
    const apiErr = extractApiError(err);
    res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Inkpress Comic Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
