import React from 'react';
import { CheckCircle, XCircle, BarChart3, Cpu, Zap, Layers } from 'lucide-react';

const AnalysisResults = ({ result, aiEstimate }) => {
  if (!result) return null;

  const formatNumber = (num) => {
    return num?.toLocaleString() || '0';
  };

  const getComplexityColor = (complexity) => {
    switch (complexity?.toLowerCase()) {
      case 'simple':
        return 'text-green-600 dark:text-green-400';
      case 'moderate':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'complex':
        return 'text-orange-600 dark:text-orange-400';
      case 'very complex':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Analysis Results
          </h3>
        </div>
        <div className="group relative">
          <div className="cursor-help text-sm text-primary-600 dark:text-primary-400 font-medium bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded">
            How this works?
          </div>
          <div className="absolute right-0 w-64 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-lg text-xs z-50 hidden group-hover:block text-gray-600 dark:text-gray-300">
            <p className="font-bold mb-1">Hybrid Analysis Engine</p>
            <p className="mb-2">
              1. <span className="text-orange-500">Standard Analysis</span> uses Regex to count keywords (Line counts, I/O). It is deterministic but can be inaccurate for resource estimation.
            </p>
            <p>
              2. <span className="text-purple-500">AI Smart Estimate</span> uses deep learning to understand circuit logic and predict actual FPGA synthesis results (LUTs/FFs).
            </p>
          </div>
        </div>
      </div>

      {result.compilation_error ? (
        <div className="space-y-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-start space-x-2">
              <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-red-800 dark:text-red-200">
                  Compilation Error
                </h4>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  {result.error}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* AI vs Standard Comparison */}
          {aiEstimate && (
            <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl mb-6">
              <h4 className="flex items-center gap-2 text-sm font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider mb-3">
                <Zap className="w-4 h-4" /> AI Smart Estimate
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 block mb-1">Estimated LUTs</span>
                  <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">
                    {formatNumber(aiEstimate.estimated_luts)}
                    <span className="text-xs font-normal text-gray-500 ml-2">
                      (vs {formatNumber(result.estimated_luts)} regex)
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 block mb-1">Estimated FFs</span>
                  <div className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">
                    {formatNumber(aiEstimate.estimated_ffs)}
                    <span className="text-xs font-normal text-gray-500 ml-2">
                      (vs {formatNumber(result.estimated_flip_flops)} regex)
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-indigo-700 dark:text-indigo-300 italic border-t border-indigo-200 dark:border-indigo-800 pt-2">
                " {aiEstimate.explanation} "
              </div>
            </div>
          )}

          {/* Summary Stats (Legacy/Regex) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg opacity-75">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatNumber(result.estimated_luts)}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                Regex LUTs
              </div>
            </div>

            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg opacity-75">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatNumber(result.estimated_flip_flops)}
              </div>
              <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                Regex FFs
              </div>
            </div>

            <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {formatNumber(result.total_io)}
              </div>
              <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                Total I/O
              </div>
            </div>

            <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {formatNumber(result.total_gates)}
              </div>
              <div className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                Total Gates
              </div>
            </div>
          </div>

          {/* Complexity */}
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Design Complexity:
              </span>
            </div>
            <span className={`text-sm font-semibold ${getComplexityColor(result.complexity_score)}`}>
              {result.complexity_score}
            </span>
          </div>

          {/* Detailed Breakdown */}
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 flex items-center space-x-2">
              <Layers className="h-4 w-4" />
              <span>Resource Breakdown (Regex)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gate Counts */}
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Gate Types
                </h5>
                <div className="space-y-1">
                  {result.gate_counts && Object.entries(result.gate_counts).map(([gate, count]) => (
                    count > 0 && (
                      <div key={gate} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400 capitalize">
                          {gate} gates:
                        </span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {count}
                        </span>
                      </div>
                    )
                  ))}
                </div>
              </div>

              {/* I/O Counts */}
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  I/O & Signals
                </h5>
                <div className="space-y-1">
                  {result.io_counts && Object.entries(result.io_counts).map(([type, count]) => (
                    <div key={type} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 capitalize">
                        {type}:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Control Structures */}
            {result.control_counts && Object.values(result.control_counts).some(count => count > 0) && (
              <div className="space-y-2">
                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Control Structures
                </h5>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.entries(result.control_counts).map(([structure, count]) => (
                    count > 0 && (
                      <div key={structure} className="flex justify-between text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <span className="text-gray-600 dark:text-gray-400 capitalize">
                          {structure}:
                        </span>
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {count}
                        </span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisResults; 