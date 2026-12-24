import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { downloadFile } from '../utils/downloadFile';

type DownloadPayload = {
  fetchFile: () => Promise<Blob>;
  fileName: string;
};

export function useDownload() {
  const { mutate: download, isPending: isDownloading } = useMutation<
    void,
    Error,
    DownloadPayload
  >({
    mutationFn: async ({ fetchFile, fileName }) =>
      downloadFile(await fetchFile(), fileName),
    onError: (error) => {
      toast.error(error.message || 'Could not download the file');
    },
  });

  return { download, isDownloading };
}
