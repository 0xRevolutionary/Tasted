import { paths } from '@/app/router/paths';
import { ArrowLeft, Check, Copy, Key, Terminal } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface EndpointDoc {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  title: string;
  description: string;
  queryParams?: { name: string; type: string; description: string }[];
  sampleResponse: string;
}

const ENDPOINTS: EndpointDoc[] = [
  // Healthcare endpoints (require X-API-Key header)
  {
    method: 'PUT',
    path: '/api/healthcare/external/profile',
    title: 'Create or update health profile',
    description: 'Creates or updates your health profile with body metrics, goals, and activity level. Returns the full profile state.',
    sampleResponse: `{
  "profile": {
    "birth_date": "1990-01-15",
    "sex": "male",
    "height_cm": 180,
    "activity_level": "moderate",
    "timezone": "UTC"
  },
  "goal": {
    "start_weight_kg": 75,
    "target_weight_kg": 70,
    "target_date": "2026-12-31",
    "status": "active",
    "progress_percent": 6.7
  },
  "target": {
    "calories_kcal": 2200,
    "protein_g": 165,
    "carbs_g": 275,
    "fat_g": 73
  },
  "latest_weight_kg": 75
}`,
  },
  {
    method: 'GET',
    path: '/api/healthcare/external/profile',
    title: 'Get health profile',
    description: 'Returns your current health profile, active goal, nutrition targets, and latest weight.',
    sampleResponse: `{
  "profile": {
    "birth_date": "1990-01-15",
    "sex": "male",
    "height_cm": 180,
    "activity_level": "moderate",
    "timezone": "UTC"
  },
  "goal": {
    "start_weight_kg": 75,
    "target_weight_kg": 70,
    "target_date": "2026-12-31",
    "status": "active",
    "progress_percent": 6.7
  },
  "target": {
    "calories_kcal": 2200,
    "protein_g": 165,
    "carbs_g": 275,
    "fat_g": 73
  },
  "latest_weight_kg": 75
}`,
  },
  {
    method: 'GET',
    path: '/api/healthcare/external/dashboard',
    title: 'Get daily dashboard',
    description: 'Returns today\'s food diary entries, nutrition totals, remaining calories/macros, recent foods, and weight summary.',
    queryParams: [
      { name: 'date', type: 'string', description: 'Date in YYYY-MM-DD format (default: today in your timezone)' },
    ],
    sampleResponse: `{
  "date": "2026-11-22",
  "profile": { ... },
  "goal": { ... },
  "target": { "calories_kcal": 2200, "protein_g": 165, "carbs_g": 275, "fat_g": 73 },
  "entries": [
    { "id": "uuid", "name": "Chicken breast", "meal": "lunch", "calories_kcal": 284, "protein_g": 53.4, "carbs_g": 0, "fat_g": 6.2 }
  ],
  "totals": { "calories_kcal": 284, "protein_g": 53.4, "carbs_g": 0, "fat_g": 6.2 },
  "remaining": { "calories_kcal": 1916, "protein_g": 111.6, "carbs_g": 275, "fat_g": 66.8 },
  "recent_foods": [...],
  "weight_summary": { "latest_weight_kg": 75, "start_weight_kg": 75, "target_weight_kg": 70, "progress_percent": 6.7 }
}`,
  },
  {
    method: 'GET',
    path: '/api/healthcare/external/progress',
    title: 'Get weight progress',
    description: 'Returns weight history, goal progress, and weekly averages for the specified range.',
    queryParams: [
      { name: 'range', type: 'string', description: 'Time range: 30d | 90d | all (default: 30d)' },
    ],
    sampleResponse: `{
  "range": "30d",
  "weights": [
    { "id": "uuid", "weight_kg": 75.0, "measured_at": "2026-11-22T07:00:00Z" }
  ],
  "goal": { "start_weight_kg": 75, "target_weight_kg": 70, "progress_percent": 6.7 },
  "latest_weight_kg": 75,
  "progress_percent": 6.7,
  "weekly_change_kg": -0.5,
  "weekly_averages": { "calories_kcal": 2100, "protein_g": 158, "carbs_g": 265, "fat_g": 71 }
}`,
  },
  {
    method: 'POST',
    path: '/api/healthcare/external/targets/recalculate',
    title: 'Recalculate nutrition targets',
    description: 'Recalculates daily calorie and macro targets based on current weight, profile, and goal. Call after logging a new weight entry.',
    sampleResponse: `{
  "calories_kcal": 2150,
  "protein_g": 161,
  "carbs_g": 269,
  "fat_g": 72
}`,
  },
  {
    method: 'DELETE',
    path: '/api/healthcare/external/me',
    title: 'Delete all health data',
    description: 'Permanently deletes your health profile, goals, targets, food diary, and weight entries. Your Tasted account remains intact.',
    sampleResponse: `{} (204 No Content)`,
  },
];

const STATUS_CODES = [
  { code: '200 OK', meaning: 'Request succeeded and JSON payload is returned.' },
  { code: '400 Bad Request', meaning: 'Missing or invalid query parameters.' },
  { code: '401 Unauthorized', meaning: 'Missing, malformed, or revoked API key.' },
  { code: '404 Not Found', meaning: 'The requested resource does not exist.' },
  { code: '429 Too Many Requests', meaning: 'Rate limit exceeded. Retry after a short pause.' },
];

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="overflow-hidden rounded-s border border-[#d1d5db] bg-[#f9fafb]">
      <div className="flex items-center justify-between border-b border-[#e5e7eb] bg-[#ffffff] px-3 py-1.5">
        <span className="font-mono text-xs text-content-tertiary">{label ?? 'Example'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-content-primary hover:opacity-75"
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-content-primary">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export const ApiDocsPage = () => {
  const baseUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api` : 'https://localhost:8443/api';

  const curlExampleHealthcare = `curl -X GET "${baseUrl}/healthcare/external/profile" \\
  -H "X-API-Key: YOUR_PUBLIC_API_KEY" \\
  -H "Accept: application/json"`;

  return (
    <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-6 pb-10">
      {/* Top navigation */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to={paths.healthSettings}
          className="inline-flex items-center gap-1.5 text-m font-medium text-content-primary hover:opacity-75"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to settings
        </Link>
      </div>

      {/* Header */}
      <header className="flex flex-col gap-2 rounded-m border border-[#e5e7eb] bg-[#ffffff] p-5">
        <div className="flex items-center gap-2">
          <Terminal size={20} className="text-[#1d4ed8]" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-content-primary">Tasted Public API</h1>
        </div>
        <p className="text-m text-content-tertiary">
          REST API for accessing your healthcare data externally. All endpoints use the <code className="font-mono">X-API-Key</code> header for authentication.
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-s bg-[#eff6ff] px-2.5 py-1 font-mono font-semibold text-[#1d4ed8]">
            Base URL: {baseUrl}
          </span>
          <span className="rounded-s bg-[#f3f4f6] px-2.5 py-1 font-mono text-content-tertiary">
            Format: JSON
          </span>
        </div>
      </header>

      {/* Authentication */}
      <section className="flex flex-col gap-3 rounded-m border border-[#e5e7eb] bg-[#ffffff] p-5">
        <div className="flex items-center gap-2">
          <Key size={18} className="text-content-primary" aria-hidden="true" />
          <h2 className="text-heading-xs font-semibold text-content-primary">Authentication</h2>
        </div>
        <p className="text-m text-content-tertiary">
          Generate your API key in <Link to={paths.healthSettings} className="font-medium text-[#1d4ed8] underline">Settings</Link>.
          Use different headers depending on the endpoint group:
        </p>
        <div className="flex flex-col gap-3">
          <div className="rounded-s bg-[#f0fdf4] border border-[#dcfce7] p-3">
            <p className="font-semibold text-[#166534] mb-1">Healthcare endpoints (<code className="font-mono">/api/healthcare/external/*</code>)</p>
            <p className="text-sm text-[#166534]">Header: <code className="font-mono">X-API-Key: YOUR_KEY</code></p>
            <CodeBlock label="cURL" code={curlExampleHealthcare} />
          </div>
        </div>
      </section>

      {/* Endpoints */}
      <section className="flex flex-col gap-4">
        <h2 className="text-heading-xs font-semibold text-content-primary">Endpoints</h2>

        {ENDPOINTS.map((endpoint) => (
          <article
            key={endpoint.path}
            className="flex flex-col gap-3 rounded-m border border-[#e5e7eb] bg-[#ffffff] p-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-s bg-[#dcfce7] px-2 py-0.5 font-mono text-xs font-bold text-[#166534]">
                {endpoint.method}
              </span>
              <code className="font-mono text-m font-semibold text-content-primary">
                {endpoint.path}
              </code>
            </div>

            <div>
              <h3 className="text-m font-semibold text-content-primary">{endpoint.title}</h3>
              <p className="mt-0.5 text-m text-content-tertiary">{endpoint.description}</p>
            </div>

            {endpoint.queryParams && endpoint.queryParams.length > 0 ? (
              <div className="overflow-x-auto rounded-s border border-[#e5e7eb]">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="bg-[#f9fafb] text-content-tertiary">
                    <tr>
                      <th className="border-b border-[#e5e7eb] px-3 py-2 font-semibold">
                        Parameter
                      </th>
                      <th className="border-b border-[#e5e7eb] px-3 py-2 font-semibold">Type</th>
                      <th className="border-b border-[#e5e7eb] px-3 py-2 font-semibold">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {endpoint.queryParams.map((param) => (
                      <tr key={param.name} className="border-b border-[#e5e7eb] last:border-b-0">
                        <td className="px-3 py-2 font-mono font-medium text-content-primary">
                          {param.name}
                        </td>
                        <td className="px-3 py-2 font-mono text-content-tertiary">{param.type}</td>
                        <td className="px-3 py-2 text-content-tertiary">{param.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <CodeBlock label="200 OK — Sample Response" code={endpoint.sampleResponse} />
          </article>
        ))}
      </section>

      {/* HTTP Status Codes */}
      <section className="flex flex-col gap-3 rounded-m border border-[#e5e7eb] bg-[#ffffff] p-5">
        <h2 className="text-heading-xs font-semibold text-content-primary">HTTP Status Codes</h2>
        <div className="overflow-x-auto rounded-s border border-[#e5e7eb]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#f9fafb] text-content-tertiary">
              <tr>
                <th className="border-b border-[#e5e7eb] px-3 py-2 font-semibold">Status</th>
                <th className="border-b border-[#e5e7eb] px-3 py-2 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {STATUS_CODES.map((row) => (
                <tr key={row.code} className="border-b border-[#e5e7eb] last:border-b-0">
                  <td className="px-3 py-2 font-mono font-semibold text-content-primary">
                    {row.code}
                  </td>
                  <td className="px-3 py-2 text-content-tertiary">{row.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ApiDocsPage;
