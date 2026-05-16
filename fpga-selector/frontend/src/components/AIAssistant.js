import React, { useState } from 'react';
import { modifyCode } from '../utils/api';
import { Sparkles, Edit, MessageSquare } from 'lucide-react';

const AIAssistant = ({ code, analysis, recommendations, onAsk }) => {
  const [activeTab, setActiveTab] = useState('suggest'); // 'suggest' | 'modify'
  const [suggestion, setSuggestion] = useState('');
  const [modifiedCode, setModifiedCode] = useState('');
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const handleAISuggest = async () => {
    if (!code?.trim()) {
      setErr('Enter Verilog first.');
      return;
    }
    setErr(null);
    setLoading(true);
    try {
      const res = await onAsk({
        code,
        analysis,
        recommendations,
        userQuestion: 'Based on the provided code, suggest me the best FPGA board for implementing this circuit. Format: Best Board - [board name], Concluding Statement - [brief explanation]'
      });
      setSuggestion(res.answer || '');
    } catch (e) {
      let errorMessage = e.message || 'Failed to get AI suggestion';
      if (errorMessage.includes('429')) {
        errorMessage = '⚠️ Google AI Quota Exceeded. Please wait a minute or use a new API Key.';
      }
      setErr(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleModify = async () => {
    if (!code?.trim() || !instruction.trim()) {
      setErr('Please enter code and an instruction.');
      return;
    }
    setLoading(true);
    setErr(null);
    setModifiedCode('');
    try {
      const res = await modifyCode(code, instruction);
      setModifiedCode(res.code);
    } catch (e) {
      setErr(e.message || 'Modification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-0 overflow-hidden">
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('suggest')}
          className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'suggest' ? 'bg-primary-50 dark:bg-primary-900/10 text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <MessageSquare className="w-4 h-4" /> Recommendation
        </button>
        <button
          onClick={() => setActiveTab('modify')}
          className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'modify' ? 'bg-primary-50 dark:bg-primary-900/10 text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <Edit className="w-4 h-4" /> Modify Code
        </button>
      </div>

      <div className="p-6">
        {activeTab === 'suggest' ? (
          <>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              AI Board Recommendation
            </h3>
            <div className="flex justify-center mb-4">
              <button
                onClick={handleAISuggest}
                disabled={loading || !code?.trim()}
                className="btn-primary px-6 py-2 text-sm font-medium"
              >
                {loading ? 'AI Analyzing...' : 'AI Suggest'}
              </button>
            </div>
            {suggestion && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 animate-fade-in">
                <div className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                  AI Recommendation:
                </div>
                <div className="text-sm text-blue-700 dark:text-blue-300 whitespace-pre-wrap">
                  {suggestion}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              AI Code Modifier
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Instruction
                </label>
                <textarea
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="e.g., 'Optimize for speed', 'Add a reset signal', 'Fix syntax errors'"
                  className="w-full h-20 p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm"
                />
              </div>
              <button
                onClick={handleModify}
                disabled={loading || !instruction.trim()}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loading ? 'Generating...' : 'Modify Code'}
              </button>

              {modifiedCode && (
                <div className="mt-4 animate-fade-in">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Modified Code:</h4>
                  <pre className="p-3 bg-gray-900 text-gray-100 rounded-md text-xs overflow-x-auto">
                    <code>{modifiedCode}</code>
                  </pre>
                  <button
                    onClick={() => navigator.clipboard.writeText(modifiedCode)}
                    className="mt-2 text-xs text-primary-600 hover:underline"
                  >
                    Copy to Clipboard
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {err && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded mb-3 text-sm">
            {err}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;
