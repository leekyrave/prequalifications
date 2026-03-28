// export default function ResultPage() {
//   return <div>Result Page</div>
// }

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

import { Layout } from '../components/Layout';
import { Container } from '../components/Container';
import type { ProcessingResult } from '../types/refinery';

export function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    axios
      .get<ProcessingResult>(`/api/result/${id}`)
      .then((res) => setResult(res.data))
      .catch(() => setError('Failed to load the result.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <Layout>
      <Container>
        <h1 className="text-4xl font-black text-center text-slate-900 mb-10">Result</h1>

        {loading && (
          <p className="text-center text-slate-400 text-sm">Loading...</p>
        )}

        {error && (
          <p className="text-center text-red-500 text-sm">{error}</p>
        )}

        {result && (
          <div>
            {/* Render the result details here */}
          </div>
        )}
      </Container>
    </Layout>
  );
}

export default ResultPage;