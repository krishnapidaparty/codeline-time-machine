import { NextRequest, NextResponse } from 'next/server';
import simpleGit from 'simple-git';
import { promises as fs } from 'fs';
import path from 'path';
import { openai } from '@ai-sdk/openai';
import { generateText } from 'ai';

interface CommitAnalysis {
  hash: string;
  author: string;
  date: string;
  message: string;
  aiSummary: string;
}

export async function POST(request: NextRequest) {
  let tempRepoPath: string | null = null;
  
  try {
    const body = await request.json();
    const { repoUrl } = body;

    if (!repoUrl) {
      return NextResponse.json(
        { error: 'Repository URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(repoUrl);
    } catch {
      return NextResponse.json(
        { error: 'Invalid repository URL format' },
        { status: 400 }
      );
    }

    // Create temporary directory for cloning
    tempRepoPath = path.join('/tmp', 'repos', Date.now().toString());
    await fs.mkdir(tempRepoPath, { recursive: true });

    // Initialize git instance
    const git = simpleGit();

    console.log(`Cloning repository: ${repoUrl} to ${tempRepoPath}`);
    
    // Clone the repository
    await git.clone(repoUrl, tempRepoPath, ['--depth', '25']);

    // Change to the cloned repository directory
    const repoGit = simpleGit(tempRepoPath);

    // Get the latest 20 commits
    console.log('Fetching commit history...');
    const log = await repoGit.log(['--max-count=20']);

    const commitAnalyses: CommitAnalysis[] = [];

    // Process each commit
    for (const commit of log.all) {
      try {
        console.log(`Processing commit: ${commit.hash.substring(0, 7)}`);
        
        // Get the diff for this commit
        const diff = await repoGit.show([commit.hash, '--format=', '--name-status']);
        
        // Only process commits with actual changes
        if (diff.trim()) {
          // Get a more detailed diff for analysis
          const detailedDiff = await repoGit.show([commit.hash, '--format=']);
          
          // Generate AI summary of the diff
          let aiSummary = 'Unable to generate AI summary';
          
          try {
            if (!process.env.OPENAI_API_KEY) {
              aiSummary = 'AI analysis unavailable - no API key configured';
            } else {
              const { text } = await generateText({
                model: openai('gpt-4o-mini'),
                prompt: `Analyze the following code diff and write a one-sentence summary of the business or technical logic that was changed. Focus on what functionality was added, modified, or removed. Example: 'Refactored the authentication middleware to support role-based access control.' 

Commit message: ${commit.message}

Here is the diff:
${detailedDiff.slice(0, 4000)}`, // Limit diff size to avoid token limits
                maxTokens: 100,
              });
              
              aiSummary = text.trim();
            }
          } catch (aiError) {
            console.error('AI analysis failed:', aiError);
            aiSummary = `Analysis failed: ${commit.message}`;
          }

          commitAnalyses.push({
            hash: commit.hash,
            author: commit.author_name,
            date: commit.date,
            message: commit.message,
            aiSummary: aiSummary
          });
        }
      } catch (commitError) {
        console.error(`Error processing commit ${commit.hash}:`, commitError);
        // Continue with other commits even if one fails
        commitAnalyses.push({
          hash: commit.hash,
          author: commit.author_name,
          date: commit.date,
          message: commit.message,
          aiSummary: `Error analyzing commit: ${commit.message}`
        });
      }
    }

    console.log(`Successfully analyzed ${commitAnalyses.length} commits`);

    return NextResponse.json({
      success: true,
      commits: commitAnalyses,
      repositoryUrl: repoUrl,
      analyzedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Repository analysis failed:', error);
    
    let errorMessage = 'Failed to analyze repository';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  } finally {
    // Cleanup: Always delete the temporary repository folder
    if (tempRepoPath) {
      try {
        console.log(`Cleaning up temporary directory: ${tempRepoPath}`);
        await fs.rm(tempRepoPath, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error('Failed to cleanup temporary directory:', cleanupError);
        // Don't throw here as the main operation might have succeeded
      }
    }
  }
}
