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
    const { question, commits, context } = body;

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        answer: "I apologize, but I cannot answer questions right now because no AI API key is configured. Please add your OpenAI API key to the .env.local file."
      });
    }

    // Prepare commit data for analysis
    const commitData = commits as CommitSummary[];
    const recentCommits = commitData.slice(0, 10); // Use most recent 10 commits for context

    const systemPrompt = `You are an AI assistant that analyzes Git repository history and answers questions about code changes, development patterns, and project evolution.

You have access to recent commit data from a repository including:
- Commit messages
- Authors
- Dates  
- AI-generated summaries of what each commit changed

When answering questions:
1. Be specific and reference actual commits when relevant
2. Identify patterns in development activity
3. Mention specific contributors when asked about team activity
4. Provide insights about code evolution and project direction
5. If you can't find relevant information in the commits, say so clearly

Repository Commit History:
${context}`;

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
      maxTokens: 500,
    });

    return NextResponse.json({
      answer: text.trim(),
      questionAsked: question,
      commitsAnalyzed: recentCommits.length
    });

  } catch (error) {
    console.error('Chat API error:', error);
    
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
