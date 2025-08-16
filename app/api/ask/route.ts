import { NextRequest, NextResponse } from 'next/server';
import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';

interface CommitSummary {
  hash: string;
  author: string;
  date: string;
  message: string;
  aiSummary: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question, commitSummaries } = body;

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    if (!commitSummaries || !Array.isArray(commitSummaries)) {
      return NextResponse.json(
        { error: 'Commit summaries array is required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        answer: "I apologize, but I cannot answer questions right now because no AI API key is configured. Please add your OpenAI API key to the .env.local file."
      });
    }

    // Format the commit summaries into a readable string for context
    const formattedSummaries = commitSummaries
      .map((commit: CommitSummary, index: number) => {
        const commitDate = new Date(commit.date).toLocaleDateString();
        return `${index + 1}. [${commitDate}] ${commit.author}
   Commit Message: ${commit.message}
   AI Summary: ${commit.aiSummary}
   Hash: ${commit.hash.substring(0, 7)}`;
      })
      .join('\n\n');

    // Create system prompt for the LLM
    const systemPrompt = `You are an expert software developer who helps users understand a project's history. Based ONLY on the following commit summaries, answer the user's question. 

If the information is not in the summaries, clearly state that the recent history does not provide an answer to that specific question.

When answering:
- Be specific and reference commits when relevant
- Identify patterns in the development activity
- Mention specific contributors when asked about team activity
- Provide insights about code evolution and project direction
- Use dates and commit information to provide temporal context

Context:
${formattedSummaries}`;

    // Call the LLM with the system prompt and user's question
    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: question
        }
      ],
      maxTokens: 600,
      temperature: 0.7,
    });

    // Return the AI's answer as a JSON object
    return NextResponse.json({
      answer: text.trim()
    });

  } catch (error) {
    console.error('Q&A API error:', error);
    
    let errorMessage = 'Failed to process your question';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
