'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface CommitSummary {
  hash: string;
  message: string;
  author: string;
  date: string;
  aiSummary: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [repoUrl, setRepoUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisComplete, setAnalysisComplete] = useState<boolean>(false);
  const [commitSummaries, setCommitSummaries] = useState<CommitSummary[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isAsking, setIsAsking] = useState<boolean>(false);

  // Example questions for better UX
  const exampleQuestions = [
    "What was the biggest recent change?",
    "How has the authentication logic evolved?", 
    "Who are the most active contributors?",
    "What patterns do you see in recent development?",
    "Summarize the major features added recently"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ repoUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze repository');
      }

      setCommitSummaries(data.commits || []);
      setAnalysisComplete(true);
      
      // Add a welcome message to the chat
      const welcomeMessage: ChatMessage = {
        role: 'assistant',
        content: `Repository analysis complete! I've analyzed ${data.commits?.length || 0} commits from your repository. You can now ask me questions about the codebase history, changes, and patterns.`
      };
      setChatHistory([welcomeMessage]);
      
    } catch (error) {
      console.error('Analysis failed:', error);
      alert(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion.trim()) return;

    const newMessage: ChatMessage = {
      role: 'user',
      content: currentQuestion
    };

    setChatHistory(prev => [...prev, newMessage]);
    const question = currentQuestion;
    setCurrentQuestion('');
    setIsAsking(true);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          question,
          commitSummaries
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process question');
      }

      const aiResponse: ChatMessage = {
        role: 'assistant',
        content: data.answer || 'I apologize, but I could not generate a response to your question.'
      };

      setChatHistory(prev => [...prev, aiResponse]);
      
    } catch (error) {
      console.error('Chat failed:', error);
      const errorResponse: ChatMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error while processing your question. Please try again.'
      };
      setChatHistory(prev => [...prev, errorResponse]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-extrabold bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent mb-4 tracking-tight">
            ⚡ Codeline Time Machine
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            Unlock the secrets of your codebase with AI-powered repository analysis
          </p>
        </div>

        {!analysisComplete ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-slate-700/50">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 transform hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Analyze Your Repository
                </h2>
                <p className="text-gray-400">
                  Paste any public GitHub repository URL to get started
                </p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="repoUrl" className="block text-sm font-medium text-gray-300 mb-3 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    GitHub Repository URL
                  </label>
                  <input
                    type="url"
                    id="repoUrl"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:bg-slate-700/70"
                    required
                    disabled={isLoading}
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading || !repoUrl.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800 transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-xl"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analyzing Repository...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Analyze Repository
                    </span>
                  )}
                </button>
              </form>

              {isLoading && (
                <div className="mt-8 text-center animate-fade-in">
                  <div className="inline-flex items-center px-6 py-4 bg-gradient-to-r from-slate-700 to-slate-600 text-gray-200 rounded-xl border border-slate-600 shadow-lg">
                    <div className="flex space-x-1 mr-4">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" style={{animationDelay: '100ms'}}></div>
                      <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" style={{animationDelay: '200ms'}}></div>
                    </div>
                    <span className="font-medium">Cloning repo and analyzing history...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto">
            <div className="bg-slate-800/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden">
              {/* Chat Header */}
              <div className="border-b border-slate-700/50 p-6 bg-gradient-to-r from-slate-700/50 to-slate-600/50">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl flex items-center justify-center mr-4">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Repository Analysis Complete
                    </h2>
                    <p className="text-gray-300 mt-1">
                      Ask questions about your codebase history and evolution
                    </p>
                  </div>
                </div>
              </div>

              {/* Analyzed Commits Display */}
              <div className="p-6 border-b border-slate-700/50">
                <details className="bg-slate-700/50 p-4 rounded-xl border border-slate-600/50 cursor-pointer hover:bg-slate-700/70 transition-all duration-200">
                  <summary className="font-semibold text-white hover:text-blue-400 transition-colors duration-200 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    📋 View Analyzed Commits ({commitSummaries.length} commits)
                  </summary>
                  <div className="mt-4 space-y-4 max-h-80 overflow-y-auto">
                    {commitSummaries.map((commit, index) => (
                      <div key={index} className="p-4 bg-slate-800/60 rounded-xl border border-slate-600/30 hover:border-slate-500/50 transition-all duration-200 group">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <code className="font-mono text-xs text-cyan-400 bg-slate-900/50 px-2 py-1 rounded-md">
                              #{commit.hash.substring(0, 7)}
                            </code>
                            <span className="text-sm text-gray-300">•</span>
                            <p className="text-sm text-gray-300 font-medium">
                              {commit.author}
                            </p>
                          </div>
                          <p className="text-xs text-gray-400">
                            {new Date(commit.date).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="font-medium text-white mb-3 leading-relaxed">
                          {commit.message}
                        </p>
                        <div className="bg-gradient-to-r from-blue-900/30 to-cyan-900/30 border border-blue-700/30 p-3 rounded-lg">
                          <div className="flex items-start">
                            <svg className="w-4 h-4 text-blue-400 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <p className="text-sm text-blue-200 leading-relaxed">
                              {commit.aiSummary}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>

              {/* Chat Messages */}
              <div className="h-96 overflow-y-auto p-6 space-y-4">
                {chatHistory.length === 0 ? (
                  <div className="text-center text-gray-400 mt-12">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <p className="text-lg font-medium text-white mb-2">Start asking questions!</p>
                    <p className="text-sm text-gray-400">
                      Your repository has been analyzed and is ready for intelligent Q&A
                    </p>
                  </div>
                ) : (
                  chatHistory.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                      style={{animationDelay: `${index * 100}ms`}}
                    >
                      <div
                        className={`max-w-lg px-5 py-3 rounded-2xl shadow-lg transform hover:scale-[1.02] transition-all duration-200 ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white ml-8'
                            : 'bg-slate-700/70 border border-slate-600/50 text-gray-100 mr-8'
                        }`}
                      >
                        {message.role === 'assistant' ? (
                          <div className="prose prose-sm max-w-none prose-invert">
                            <ReactMarkdown 
                              components={{
                              p: ({children}) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                              ul: ({children}) => <ul className="mb-3 pl-4 list-disc space-y-1">{children}</ul>,
                              ol: ({children}) => <ol className="mb-3 pl-4 list-decimal space-y-1">{children}</ol>,
                              li: ({children}) => <li className="mb-1">{children}</li>,
                              strong: ({children}) => <strong className="font-semibold text-blue-300">{children}</strong>,
                              em: ({children}) => <em className="italic text-cyan-300">{children}</em>,
                              code: ({children}) => <code className="bg-slate-900/60 text-cyan-300 px-2 py-1 rounded-md text-sm font-mono">{children}</code>,
                              pre: ({children}) => <pre className="bg-slate-900/60 p-3 rounded-lg text-sm font-mono overflow-x-auto mb-3 border border-slate-600/30">{children}</pre>
                              }}
                            >
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        ) : (
                          <div className="font-medium">{message.content}</div>
                        )}
                      </div>
                    </div>
                  ))
                )}
                
                {/* Show typing indicator when AI is thinking */}
                {isAsking && (
                  <div className="flex justify-start animate-fade-in">
                    <div className="bg-slate-700/70 border border-slate-600/50 px-5 py-3 rounded-2xl mr-8">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '100ms'}}></div>
                          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '200ms'}}></div>
                        </div>
                        <span className="text-sm text-gray-300 ml-2">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="border-t border-slate-700/50 p-6 bg-slate-800/50">
                {/* Example Questions */}
                <div className="mb-4">
                  <div className="flex items-center mb-3">
                    <svg className="w-4 h-4 text-amber-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <p className="text-sm text-amber-400 font-medium">💡 Try these questions:</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {exampleQuestions.map((question, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentQuestion(question)}
                        className="text-xs bg-slate-600/50 hover:bg-slate-600 border border-slate-500/50 hover:border-slate-400 text-gray-300 hover:text-white py-2 px-4 rounded-full transition-all duration-200 hover:scale-105 hover:shadow-lg transform"
                        disabled={isAsking}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleQuestionSubmit} className="flex space-x-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={currentQuestion}
                      onChange={(e) => setCurrentQuestion(e.target.value)}
                      placeholder="Ask a question about your repository..."
                      className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:bg-slate-700/70 pr-12"
                      disabled={isAsking}
                    />
                    <svg className="absolute right-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <button
                    type="submit"
                    disabled={!currentQuestion.trim() || isAsking}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800 transform hover:scale-105 disabled:hover:scale-100 shadow-lg hover:shadow-xl flex items-center"
                  >
                    {isAsking ? (
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Reset Button */}
            <div className="text-center mt-8">
              <button
                onClick={() => {
                  setAnalysisComplete(false);
                  setRepoUrl('');
                  setChatHistory([]);
                  setCommitSummaries([]);
                  setIsAsking(false);
                }}
                className="inline-flex items-center px-6 py-3 bg-slate-700/50 hover:bg-slate-600/70 border border-slate-600/50 hover:border-slate-500 text-gray-300 hover:text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 transform shadow-lg hover:shadow-xl"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Analyze Another Repository
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
