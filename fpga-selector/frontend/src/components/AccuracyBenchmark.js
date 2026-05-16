import React, { useState } from 'react';
import { BarChart3, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { analyzeCode, estimateResources, BENCHMARK_DATA } from '../utils/api';

const AccuracyBenchmark = () => {
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    const runBenchmark = async () => {
        setLoading(true);
        setResults(null);
        setProgress(0);

        const newResults = [];

        try {
            for (let i = 0; i < BENCHMARK_DATA.length; i++) {
                const item = BENCHMARK_DATA[i];

                // 1. Run Regex Analysis (Local)
                const regexResult = await analyzeCode(item.code);

                // 2. Run AI Analysis (Remote)
                let aiResult = { estimated_luts: 0, estimated_ffs: 0 };
                try {
                    aiResult = await estimateResources(item.code);
                } catch (e) {
                    console.error("AI Estimate failed for", item.name, e);
                }

                newResults.push({
                    ...item,
                    regex_luts: regexResult.analysis.estimated_luts,
                    ai_luts: aiResult.estimated_luts || 0,
                    regex_error: Math.abs(regexResult.analysis.estimated_luts - item.actual_luts),
                    ai_error: Math.abs((aiResult.estimated_luts || 0) - item.actual_luts)
                });

                setProgress(((i + 1) / BENCHMARK_DATA.length) * 100);
            }

            setResults(newResults);
        } catch (error) {
            console.error("Benchmark failed", error);
        } finally {
            setLoading(false);
        }
    };

    const calculateAccuracy = (results) => {
        if (!results) return 0;
        const totalError = results.reduce((acc, curr) => {
            // Simple error percentage cap at 100%
            const aiErr = Math.min(Math.abs(curr.ai_luts - curr.actual_luts) / curr.actual_luts, 1);
            return acc + (1 - aiErr);
        }, 0);
        return Math.round((totalError / results.length) * 100);
    };

    return (
        <div className="card p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-primary-600" />
                        Accuracy Benchmark
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Compare "Regex Heuristics" vs "AI Estimation" against Ground Truth.
                    </p>
                </div>
                <button
                    onClick={runBenchmark}
                    disabled={loading}
                    className="btn-primary flex items-center gap-2"
                >
                    {loading ? <RefreshCw className="animate-spin w-4 h-4" /> : null}
                    {loading ? 'Running Tests...' : 'Run Benchmark'}
                </button>
            </div>

            {loading && (
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mb-6">
                    <div className="bg-primary-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>
            )}

            {results && (
                <div className="animate-fade-in space-y-6">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
                        <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                        <div>
                            <h3 className="text-lg font-semibold text-green-800 dark:text-green-100">
                                AI Accuracy Score: {calculateAccuracy(results)}%
                            </h3>
                            <p className="text-sm text-green-700 dark:text-green-300">
                                Based on deviation from synthesis ground truth.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {results.map((res) => (
                            <div key={res.id} className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">{res.name}</h4>
                                        <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">{res.difficulty}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-gray-900 dark:text-gray-100">Actual: {res.actual_luts} LUTs</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <span className="block text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">Regex Estimate</span>
                                        <div className="font-semibold text-orange-600 dark:text-orange-400">
                                            {res.regex_luts} LUTs
                                            <span className="text-xs ml-1 opacity-75">
                                                ({res.regex_luts > res.actual_luts ? '+' : ''}{res.regex_luts - res.actual_luts})
                                            </span>
                                        </div>
                                    </div>
                                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-100 dark:border-blue-800">
                                        <span className="block text-blue-600 dark:text-blue-300 text-xs uppercase tracking-wider flex items-center gap-1">
                                            <AlertTriangle className="w-3 h-3" /> AI Estimate
                                        </span>
                                        <div className="font-semibold text-blue-700 dark:text-blue-200">
                                            {res.ai_luts} LUTs
                                            <span className="text-xs ml-1 opacity-75">
                                                ({res.ai_luts > res.actual_luts ? '+' : ''}{res.ai_luts - res.actual_luts})
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccuracyBenchmark;
