import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import { Layout } from '../components/Layout';
import { Container } from '../components/Container';
import { FormRow } from '../components/FormRow';
import { FormLabel } from '../components/FormLabel';
import { InputText } from '../components/InputTextComp';
import { Button } from '../components/Button.tsx';
import { DropZone } from '../components/Dropzone';
import { ProgressBar } from '../components/Progressbar';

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
      formData.append('upload_preset', 'hackaton-test-uploads');

      const response = await axios.post('https://api.cloudinary.com/v1_1/dm6fpxskg/image/upload', formData, {
        onUploadProgress: (e) => {
          const percent = Math.round((e.loaded * 100) / (e.total ?? 1));
          setProgress(percent);
        },
      });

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
          Upload File
        </h1>

        <form
          className="max-w-md border border-gray-200 rounded p-6 mx-auto flex flex-col gap-5"
          onSubmit={handleSubmit}
        >
          <FormRow>
            <FormLabel htmlFor="email">Email</FormLabel>
            <InputText id="email" name="email" type="email" />
          </FormRow>

          <FormRow>
            <FormLabel htmlFor="message">Message</FormLabel>
            <InputText id="message" name="message" type="text" />
          </FormRow>

          <FormRow>
            <FormLabel htmlFor="image">File</FormLabel>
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