'use client';

import React, { useState } from 'react';
import { ArrowLeft, MessageCircle, FileText, Cloud, Globe, Upload, Send, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { UploadedFile, GenerationStatus, FormData } from '@/types';
import { extractTextFromFile } from '@/lib/utils';

export default function GeneratorPage() {
  const [selectedMethod, setSelectedMethod] = useState<string>('conversation');
  const [inputText, setInputText] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>('');
  const [status, setStatus] = useState<GenerationStatus>({ status: 'idle' });
  
  // 配置选项
  const [pages, setPages] = useState<string>('5-10');
  const [language, setLanguage] = useState<string>('English');
  const [tone, setTone] = useState<string>('General');
  const [audience, setAudience] = useState<string>('General');
  const [scenario, setScenario] = useState<string>('General');

  const methods = [
    {
      id: 'conversation',
      title: 'From\nConversation',
      icon: MessageCircle,
      selected: selectedMethod === 'conversation'
    },
    {
      id: 'document',
      title: 'From Imported\nDocument',
      icon: FileText,
      selected: selectedMethod === 'document'
    },
    {
      id: 'drive',
      title: 'Import from\nGoogle Drive',
      icon: Cloud,
      selected: selectedMethod === 'drive'
    },
    {
      id: 'web',
      title: 'From Web',
      icon: Globe,
      selected: selectedMethod === 'web'
    }
  ];

  const presetThemes = [
    'Redefining Office Productivity with AIGC',
    'How to Increase Employee Engagement',
    'Future Trends in Virtual Currencies',
    'Key Strategies for Remote Team Collaboration',
    'Leadership Skills for Managers',
    'Building an Effective Sales Team'
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const uploadedFile: UploadedFile = {
        file,
        name: file.name,
        size: file.size,
        type: file.type,
      };
      setUploadedFile(uploadedFile);
    }
  };

  const handleSubmit = async () => {
    if (!inputText.trim() && !uploadedFile) {
      alert('请输入内容或上传文件');
      return;
    }

    setStatus({ status: 'generating' });

    try {
      let content = inputText;
      
      if (uploadedFile && selectedMethod === 'document') {
        content = await extractTextFromFile(uploadedFile.file);
      }

      const formData: FormData = {
        content,
        templateId: 'default',
        fileName: uploadedFile?.name,
      };

      const response = await fetch('/api/generate-ppt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('生成失败');
      }

      const result = await response.json();
      
      setStatus({
        status: 'success',
        downloadUrl: result.downloadUrl,
      });
    } catch (error) {
      setStatus({
        status: 'error',
        message: error instanceof Error ? error.message : '生成失败，请重试',
      });
    }
  };

  return (
    <div className="min-h-screen" style={{
      background: 'linear-gradient(135deg, #EEEEFC 0%, #EEEEFC 13%, #F9EAEE 53%, #F2E3EF 88%)'
    }}>
      {/* 返回按钮 */}
      <div className="absolute top-10 left-10 z-10">
        <Link href="/home" className="flex items-center justify-center w-8 h-8 bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <ArrowLeft className="w-4 h-4 text-gray-600" />
        </Link>
      </div>

      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-4xl">
          {/* 问候语和说明 */}
          <div className="text-center mb-12">
            <h1 className="text-xl font-semibold text-gray-400 mb-2">Hello,</h1>
            <h2 className="text-3xl font-semibold text-gray-800 mb-6">How would you like to create your PPT?</h2>
            <div className="text-gray-500 space-y-1">
              <p>Simply enter your theme or select one of the options below.</p>
              <p>Your presentation will be ready in seconds.</p>
            </div>
          </div>

          {/* 选择方法 */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {methods.map((method) => {
              const IconComponent = method.icon;
              return (
                <div
                  key={method.id}
                  onClick={() => setSelectedMethod(method.id)}
                  className={`relative cursor-pointer rounded-3xl p-6 transition-all duration-200 ${
                    method.selected
                      ? 'bg-gradient-to-b from-purple-100 to-white border-2 border-purple-200 shadow-lg'
                      : 'bg-white border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'
                  }`}
                >
                  {method.selected && (
                    <div className="absolute inset-0 rounded-3xl border-2 border-purple-500 pointer-events-none" />
                  )}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 mb-4 flex items-center justify-center">
                      <IconComponent className="w-8 h-8 text-gray-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-800 whitespace-pre-line leading-tight">
                      {method.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 输入区域 */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            {/* 主输入区域 */}
            <div className="mb-4">
              <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                <div className="flex-shrink-0 mt-1">
                  <MessageCircle className="w-6 h-6 text-gray-400" />
                </div>
                <div className="flex-1">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter your presentation topic or theme here..."
                    className="w-full h-20 bg-transparent border-none outline-none resize-none text-gray-800 placeholder-gray-400"
                  />
                </div>
              </div>
            </div>

            {/* 文件上传和配置 */}
            <div className="border-t border-gray-100 pt-4 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {selectedMethod === 'document' && (
                    <label className="flex items-center space-x-2 cursor-pointer text-gray-600 hover:text-gray-800">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">Upload reference file(s)</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={handleFileUpload}
                        accept=".pdf,.txt,.docx"
                      />
                    </label>
                  )}
                </div>
                <div className="flex items-center space-x-4">
                  <button className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center hover:bg-purple-200 transition-colors">
                    <Send className="w-4 h-4 text-purple-600" />
                  </button>
                  <span className="text-xs text-gray-400">0/500</span>
                </div>
              </div>
            </div>

            {/* 配置选项 */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Pages:</span>
                <div className="flex items-center space-x-1 bg-gray-50 rounded px-2 py-1">
                  <span className="text-gray-800">{pages}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Language:</span>
                <div className="flex items-center space-x-1 bg-gray-50 rounded px-2 py-1">
                  <span className="text-gray-800">{language}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Tone:</span>
                <div className="flex items-center space-x-1 bg-gray-50 rounded px-2 py-1">
                  <span className="text-gray-800">{tone}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Audience:</span>
                <div className="flex items-center space-x-1 bg-gray-50 rounded px-2 py-1">
                  <span className="text-gray-800">{audience}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Scenario:</span>
                <div className="flex items-center space-x-1 bg-gray-50 rounded px-2 py-1">
                  <span className="text-gray-800">{scenario}</span>
                  <ChevronDown className="w-3 h-3 text-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* 预设主题 */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {presetThemes.map((theme, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedTheme(theme);
                    setInputText(theme);
                  }}
                  className={`px-4 py-3 rounded-full text-left text-sm transition-all duration-200 ${
                    selectedTheme === theme
                      ? 'bg-purple-100 border border-purple-200 text-purple-800'
                      : 'bg-purple-50 border border-purple-100 text-gray-700 hover:bg-purple-100 hover:border-purple-200'
                  }`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          {/* 生成按钮 */}
          <div className="text-center mt-8">
            <button
              onClick={handleSubmit}
              disabled={status.status === 'generating' || (!inputText.trim() && !uploadedFile)}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-medium transition-colors"
            >
              {status.status === 'generating' ? 'Generating...' : 'Create Presentation'}
            </button>
          </div>

          {/* 状态显示 */}
          {status.status !== 'idle' && (
            <div className="mt-6">
              {status.status === 'generating' && (
                <div className="text-center text-gray-600">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mb-2"></div>
                  <p>Creating your presentation...</p>
                </div>
              )}
              {status.status === 'success' && status.downloadUrl && (
                <div className="text-center">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                    <p className="text-green-800 mb-2">Your presentation is ready!</p>
                    <a
                      href={status.downloadUrl}
                      download
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                      Download PPT
                    </a>
                  </div>
                </div>
              )}
              {status.status === 'error' && (
                <div className="text-center">
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                    <p className="text-red-800">{status.message || 'An error occurred. Please try again.'}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 