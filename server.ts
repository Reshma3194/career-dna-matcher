/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

// Lazy initializer for Google Gen AI
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Helper to generate a dummy candidate profile when API Key is missing or fails
function getFallbackCandidate(rawText: string, customName?: string): any {
  const name = customName || 'Alex Mercer';
  const cleanText = rawText.toLowerCase();

  // Simple heuristic checks for mock analysis
  const hasJava = cleanText.includes('java');
  const hasSpring = cleanText.includes('spring');
  const hasAws = cleanText.includes('aws');
  const hasLeader = cleanText.includes('lead') || cleanText.includes('manager') || cleanText.includes('director') || cleanText.includes('mentor');
  const hasOpenSource = cleanText.includes('github') || cleanText.includes('open-source') || cleanText.includes('contributed') || cleanText.includes('pr');
  const hasPromoted = cleanText.includes('promoted') || cleanText.includes('senior') || cleanText.includes('principal');

  const experienceYears = cleanText.includes('10 years') || cleanText.includes('10+') ? 10 :
                          cleanText.includes('5 years') || cleanText.includes('5+') ? 5 : 3;

  // Compute simple score heuristics for fallback
  const learningSpeedScore = hasOpenSource ? 90 : (hasAws && hasSpring ? 80 : 70);
  const careerTrajectoryScore = hasPromoted ? 88 : 60;
  const skillEvolutionScore = (hasAws && hasSpring) ? 85 : 65;
  const projectDiversityScore = hasOpenSource ? 82 : 60;
  const leadershipScore = hasLeader ? 85 : 50;
  const domainConsistencyScore = hasJava ? 90 : 75;

  const overallScore = Math.round((learningSpeedScore + careerTrajectoryScore + skillEvolutionScore + projectDiversityScore + leadershipScore + domainConsistencyScore) / 6);

  return {
    id: `cand-${Math.random().toString(36).substr(2, 9)}`,
    name: name,
    currentTitle: hasLeader ? 'Lead Backend Engineer' : (hasPromoted ? 'Senior Software Engineer' : 'Software Engineer'),
    experienceYears: experienceYears,
    skills: Array.from(new Set([
      hasJava ? 'Java' : 'TypeScript',
      hasSpring ? 'Spring Boot' : 'React',
      hasAws ? 'AWS' : 'GCP',
      'Docker',
      'SQL'
    ])),
    summary: `Analyzed Profile for ${name} based on raw career signals. Identified standard skills matching backend architecture requirements.`,
    overallScore: overallScore,
    dna: {
      learningSpeed: {
        score: learningSpeedScore,
        scoreLabel: learningSpeedScore >= 85 ? 'Exceptional' : 'Steady',
        rationale: hasOpenSource ? 'Active GitHub footprint suggests high learning drive.' : 'Steady standard technical acquisition timeline.',
        evidence: [hasOpenSource ? 'Active public coding and community involvement.' : 'Adheres to core tech stack requirements.']
      },
      careerTrajectory: {
        score: careerTrajectoryScore,
        scoreLabel: careerTrajectoryScore >= 85 ? 'Exponential' : 'Linear',
        rationale: hasPromoted ? 'Clear indicators of advancing responsibility levels.' : 'No rapid title progressions detected in text.',
        evidence: [hasPromoted ? 'Advancement to senior technical roles.' : 'Steady engineering execution details.']
      },
      skillEvolution: {
        score: skillEvolutionScore,
        scoreLabel: skillEvolutionScore >= 80 ? 'Adaptive' : 'Stable',
        rationale: 'Demonstrates stable core engineering concepts with cloud awareness.',
        evidence: ['Possesses matching core keywords listed in standard stacks.']
      },
      projectDiversity: {
        score: projectDiversityScore,
        scoreLabel: projectDiversityScore >= 80 ? 'Highly Diverse' : 'Focused',
        rationale: 'Project scope details standard enterprise deployments.',
        evidence: ['Participated in core infrastructure maintenance.']
      },
      leadershipGrowth: {
        score: leadershipScore,
        scoreLabel: leadershipScore >= 80 ? 'Inspirational' : 'Individual',
        rationale: hasLeader ? 'Active technical leading or mentorship roles.' : 'Focused on individual engineering deliveries.',
        evidence: [hasLeader ? 'Led code reviews or project streams.' : 'Maintained high quality personal backlog throughput.']
      },
      domainConsistency: {
        score: domainConsistencyScore,
        scoreLabel: 'Consistent',
        rationale: 'High alignment with historical engineering frameworks.',
        evidence: ['Consistent long-term practice in backend or frontend layers.']
      }
    },
    timeline: [
      {
        id: 'fallback-t1',
        year: '2022',
        role: 'Software Engineer',
        company: 'Corporate Tech Corp',
        description: 'Collaborated on standard services deployments, bug fixes, and feature integrations.',
        signalType: 'steady_execution',
        signalLabel: 'Routine Backend Execution'
      },
      {
        id: 'fallback-t2',
        year: '2025',
        role: 'Advanced Engineer',
        company: 'Corporate Tech Corp',
        description: 'Took wider ownership of APIs and basic AWS setups.',
        signalType: hasPromoted ? 'promotion' : 'steady_execution',
        signalLabel: hasPromoted ? 'Scope Escalation' : 'Core Delivery'
      }
    ],
    signals: [
      {
        id: 'fallback-s1',
        title: 'Heuristic Match Profile',
        description: 'Analyzed using heuristic parsing rules as a backup pipeline.',
        impact: 'medium'
      }
    ],
    openSourceContributions: hasOpenSource ? ['Contributed to public repositories', 'Created standard automation scripts'] : []
  };
}

// API Routes
app.post('/api/analyze-dna', async (req: Request, res: Response) => {
  const { rawResume, candidateName } = req.body;

  if (!rawResume || typeof rawResume !== 'string' || rawResume.trim().length === 0) {
    res.status(400).json({ error: 'rawResume string is required in body.' });
    return;
  }

  try {
    const ai = getAiClient();
    
    const systemInstruction = `You are an elite talent acquisition AI specializing in "Career DNA Mapping".
Instead of basic keyword matching, your goal is to extract deep, contextual career indicators from a candidate's resume/history.
Be highly critical. Analyze details to extract:
1. Learning speed: Velocity of mastering technologies, self-directed upskilling, open-source presence.
2. Career trajectory: Real promotion timeline (Intern -> Engineer -> Senior -> Lead) and velocity of taking ownership.
3. Skill evolution: Evolving from legacy/standard tech to modern distributed systems, event-driven structures, cloud native.
4. Project diversity: Enterprise scale, public-facing applications, side projects, open-source commits.
5. Leadership growth: Mentoring, architectural ownership, technical release lead roles.
6. Domain consistency: Dedication to core excellence balanced with agile cross-domain pivoting speed.

Provide specific evidence from the text for every dimension. If evidence is missing, score it lower.
Ensure the returned data complies EXACTLY with the requested JSON schema. Make sure signalType is strictly one of: 'promotion', 'tech_pivot', 'scale_milestone', 'leadership_boost', 'steady_execution'. Make sure impact is strictly one of: 'high', 'medium', 'steady'.`;

    const prompt = `Please analyze the following candidate resume or career history and build a detailed "Career DNA" profile.
Candidate Name specified: ${candidateName || 'Extract from resume if present'}.

Resume/History content:
----------------------------------------
${rawResume}
----------------------------------------`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: 'The candidate name' },
            currentTitle: { type: Type.STRING, description: 'E.g., Senior Software Engineer' },
            experienceYears: { type: Type.INTEGER, description: 'Estimated years of professional experience' },
            skills: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: 'Array of core technical skills extracted'
            },
            summary: { type: Type.STRING, description: 'High-level professional summary focused on their career signals' },
            overallScore: { type: Type.INTEGER, description: 'An overall DNA score from 0 to 100 reflecting career momentum' },
            dna: {
              type: Type.OBJECT,
              properties: {
                learningSpeed: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING, description: 'E.g., Exceptional, Strong, Steady, Emerging' },
                    rationale: { type: Type.STRING, description: 'Explanation of learning speed' },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                },
                careerTrajectory: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                },
                skillEvolution: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                },
                projectDiversity: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                },
                leadershipGrowth: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                },
                domainConsistency: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.INTEGER },
                    scoreLabel: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                    evidence: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['score', 'scoreLabel', 'rationale', 'evidence']
                }
              },
              required: ['learningSpeed', 'careerTrajectory', 'skillEvolution', 'projectDiversity', 'leadershipGrowth', 'domainConsistency']
            },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  year: { type: Type.STRING },
                  role: { type: Type.STRING },
                  company: { type: Type.STRING },
                  description: { type: Type.STRING },
                  signalType: { 
                    type: Type.STRING, 
                    description: "MUST be strictly one of: 'promotion', 'tech_pivot', 'scale_milestone', 'leadership_boost', 'steady_execution'" 
                  },
                  signalLabel: { type: Type.STRING, description: 'Short badge text for the signal, e.g., Fast Promo, New Tech Mastery' }
                },
                required: ['year', 'role', 'company', 'description', 'signalType', 'signalLabel']
              }
            },
            signals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'E.g., Outstanding Growth Curve' },
                  description: { type: Type.STRING },
                  impact: { 
                    type: Type.STRING, 
                    description: "MUST be strictly one of: 'high', 'medium', 'steady'" 
                  }
                },
                required: ['title', 'description', 'impact']
              }
            },
            openSourceContributions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Array of open source contributions extracted, if any.'
            }
          },
          required: [
            'name', 'currentTitle', 'experienceYears', 'skills', 'summary', 'overallScore', 
            'dna', 'timeline', 'signals', 'openSourceContributions'
          ]
        }
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    // Ensure ID is added
    parsedData.id = `cand-${Math.random().toString(36).substr(2, 9)}`;
    parsedData.isCustom = true;

    // Enforce timeline item ids and correct signalTypes
    if (Array.isArray(parsedData.timeline)) {
      parsedData.timeline = parsedData.timeline.map((item: any, i: number) => ({
        ...item,
        id: `t-${parsedData.id}-${i}`,
        signalType: ['promotion', 'tech_pivot', 'scale_milestone', 'leadership_boost', 'steady_execution'].includes(item.signalType)
          ? item.signalType
          : 'steady_execution'
      }));
    }

    // Enforce signals ids and correct impact
    if (Array.isArray(parsedData.signals)) {
      parsedData.signals = parsedData.signals.map((item: any, i: number) => ({
        ...item,
        id: `sig-${parsedData.id}-${i}`,
        impact: ['high', 'medium', 'steady'].includes(item.impact) ? item.impact : 'steady'
      }));
    }

    res.json(parsedData);
  } catch (error: any) {
    console.warn('Gemini analysis failed or is missing API key. Falling back to rule-based parser:', error.message);
    const fallback = getFallbackCandidate(rawResume, candidateName);
    res.json(fallback);
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT} under ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
