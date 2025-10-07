import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const suggestionSchema = {
    type: Type.OBJECT,
    properties: {
        goalTitle: {
            type: Type.STRING,
            description: "Um título claro e conciso para uma meta pessoal principal.",
        },
        goalDescription: {
            type: Type.STRING,
            description: "Uma descrição breve e motivadora da meta principal.",
        },
        milestones: {
            type: Type.ARRAY,
            description: "Uma lista de 2 a 4 marcos menores e acionáveis para dividir a meta principal.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "O título do marco." },
                    description: { type: Type.STRING, description: "Uma breve descrição do marco." },
                },
                required: ["title", "description"],
            }
        },
        habits: {
            type: Type.ARRAY,
            description: "Uma lista de 2 a 3 hábitos simples, diários ou semanais, que apoiam a meta principal.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "O título do hábito sugerido." },
                    frequency: {
                        type: Type.STRING,
                        description: "A frequência recomendada para o hábito.",
                        enum: ['daily', 'weekly']
                    },
                },
                required: ["title", "frequency"],
            }
        },
    },
    required: ["goalTitle", "goalDescription", "milestones", "habits"],
};

export const getAIRecommendations = async (topic: string): Promise<AISuggestion | null> => {
    if (!process.env.API_KEY) {
        // Return mock data if API key is not available
        return {
            goalTitle: 'Dominar React para Desenvolvimento Web',
            goalDescription: 'Tornar-se proficiente em React para construir aplicações web modernas e interativas.',
            milestones: [
                { title: 'Aprender JSX e Componentes', description: 'Entender os blocos de construção fundamentais do React.' },
                { title: 'Dominar Estado e Props', description: 'Aprender como os dados fluem em uma aplicação React.' },
                { title: 'Construir um Pequeno Projeto', description: 'Aplicar seu conhecimento criando uma aplicação simples.' },
            ],
            habits: [
                { title: 'Programar em React por 30 minutos', frequency: 'daily' },
                { title: 'Ler um artigo sobre padrões do React', frequency: 'weekly' },
            ]
        };
    }
    
    try {
        const prompt = `Gere um plano de desenvolvimento pessoal abrangente para o tópico: "${topic}". O plano deve incluir uma meta principal com título e descrição, 3-4 marcos específicos para alcançá-la e 2-3 hábitos de apoio diários ou semanais.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: suggestionSchema,
            },
        });

        const jsonText = response.text.trim();
        const suggestion: AISuggestion = JSON.parse(jsonText);
        
        return suggestion;

    } catch (error) {
        console.error("Error generating AI recommendations:", error);
        throw new Error("Falha ao obter sugestões da IA.");
    }
};