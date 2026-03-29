import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Layout } from '../components/Layout';
import { Container } from '../components/Container';
import { FormRow } from '../components/FormRow';
import { FormLabel } from '../components/FormLabel';
import { InputText } from '../components/InputTextComp';
import { Button } from '../components/Button.tsx';
import { DropZone } from '../components/Dropzone';
import { ProgressBar } from '../components/Progressbar';
import { uploadFile } from '../api/upload';

export function UploadPage() {
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
 
      const response = await uploadFile(formData, setProgress);
 
      const id = response.data?.id;
      navigate(`/result/${id}`);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ?? 'Something went wrong. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
}

  return (
    <Layout>
      <Container>
        <h1 className="text-6xl font-black text-center text-slate-900 mb-20">
          Convert file into JSON
        </h1>

        <form
          className="max-w-md border border-gray-200 rounded p-6 mx-auto flex flex-col gap-5"
          onSubmit={handleSubmit}
        >
          <FormRow>
            <FormLabel htmlFor="image">Pick or drag a file</FormLabel>
            <DropZone onFile={setFile} disabled={loading} />
          </FormRow>

          {loading && <ProgressBar progress={progress} />}

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <Button type="submit" disabled={loading || !file}>
            {loading ? 'Uploading...' : 'Submit'}
          </Button>
        </form>
      </Container>
    </Layout>
  );
}

export default UploadPage;