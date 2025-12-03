import { Upload } from 'lucide-react';
import { readFileAsText, parseCSV } from '../utils/fileParser';

interface FileUploadProps {
  onPackagesLoaded: (packages: Array<{ packageName: string; filename: string }>) => void;
}

export function FileUpload({ onPackagesLoaded }: FileUploadProps) {
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileAsText(file);
      const packages = parseCSV(content);
      onPackagesLoaded(packages);
    } catch (error) {
      console.error('Error reading file:', error);
      alert('Failed to read file. Please ensure it is a valid CSV file.');
    }
  };

  return (
    <div className="w-full">
      <label
        htmlFor="file-upload"
        className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="w-12 h-12 mb-3 text-blue-500" />
          <p className="mb-2 text-sm text-gray-700">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">CSV or Excel file with NuGet packages</p>
        </div>
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept=".csv,.xlsx"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
}
