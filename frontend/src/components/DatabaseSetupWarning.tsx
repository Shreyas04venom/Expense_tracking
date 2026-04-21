import { AlertCircle, ExternalLink } from "lucide-react";
import { Card } from "./ui/Card";

export function DatabaseSetupWarning() {
  return (
    <div className="min-h-screen bg-[#f8f7ff] flex items-center justify-center p-6">
      <Card className="max-w-2xl p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-6 h-6 text-amber-600" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Database Setup Required</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              The Supabase database tables haven't been created yet. Follow these steps:
            </p>

            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3 text-sm">
              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <div>
                  <p className="font-semibold text-gray-900">Open Supabase SQL Editor</p>
                  <a
                    href="https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt/sql/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-600 hover:underline flex items-center gap-1 mt-1"
                  >
                    Open SQL Editor <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <div>
                  <p className="font-semibold text-gray-900">Copy the schema</p>
                  <p className="text-gray-500 mt-1">
                    Open <code className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">supabase/schema.sql</code> in your project
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <div>
                  <p className="font-semibold text-gray-900">Paste and run</p>
                  <p className="text-gray-500 mt-1">
                    Paste the entire SQL file and click <strong>Run</strong> (or Ctrl+Enter)
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  4
                </span>
                <div>
                  <p className="font-semibold text-gray-900">Reload this page</p>
                  <p className="text-gray-500 mt-1">
                    After the SQL runs successfully, refresh this page
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-violet-600 text-white rounded-xl font-medium hover:bg-violet-700 transition-colors text-sm"
              >
                I've run the SQL — Reload
              </button>
              <a
                href="https://supabase.com/dashboard/project/dbkqqhsnpguwmmupqvbt"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors text-sm flex items-center gap-2"
              >
                Open Supabase <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400">
                <strong>Need help?</strong> Check <code className="px-1 py-0.5 bg-gray-100 rounded">SETUP.md</code> in the project root for detailed instructions.
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
