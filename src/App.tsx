import { useState, useEffect } from 'react';
import { Package, Download, RefreshCw, Trash2 } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { PackageList } from './components/PackageList';
import { NuGetPackage } from './lib/supabase';
import {
  fetchPackageInfo,
  savePackageToDb,
  getPackagesFromDb,
  clearPackagesFromDb,
  parsePackageName,
} from './services/nugetService';
import { downloadMultiplePackages } from './utils/downloadHelper';

function App() {
  const [packages, setPackages] = useState<NuGetPackage[]>([]);
  const [selectedPackages, setSelectedPackages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  useEffect(() => {
    loadPackagesFromDb();
  }, []);

  const loadPackagesFromDb = async () => {
    try {
      const data = await getPackagesFromDb();
      setPackages(data);
    } catch (error) {
      console.error('Error loading packages:', error);
    }
  };

  const handlePackagesLoaded = async (
    parsedPackages: Array<{ packageName: string; filename: string }>
  ) => {
    setLoading(true);
    setLoadingMessage('Fetching package information from NuGet...');

    try {
      await clearPackagesFromDb();

      const fetchedPackages: NuGetPackage[] = [];

      for (let i = 0; i < parsedPackages.length; i++) {
        const { packageName } = parsedPackages[i];
        const parsed = parsePackageName(packageName);

        if (!parsed) {
          console.warn(`Invalid package format: ${packageName}`);
          continue;
        }

        setLoadingMessage(
          `Fetching ${i + 1} of ${parsedPackages.length}: ${parsed.name}...`
        );

        const packageInfo = await fetchPackageInfo(parsed.name, parsed.version);
        if (packageInfo) {
          await savePackageToDb(packageInfo);
          fetchedPackages.push(packageInfo);
        }
      }

      await loadPackagesFromDb();
      setLoadingMessage('');
    } catch (error) {
      console.error('Error processing packages:', error);
      alert('Error processing packages. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleToggleSelect = (packageId: string) => {
    const newSelected = new Set(selectedPackages);
    if (newSelected.has(packageId)) {
      newSelected.delete(packageId);
    } else {
      newSelected.add(packageId);
    }
    setSelectedPackages(newSelected);
  };

  const handleSelectAll = () => {
    const allIds = new Set(packages.map((pkg) => pkg.id!));
    setSelectedPackages(allIds);
  };

  const handleDeselectAll = () => {
    setSelectedPackages(new Set());
  };

  const handleDownloadSelected = async () => {
    const selected = packages.filter((pkg) => selectedPackages.has(pkg.id!));
    if (selected.length === 0) {
      alert('Please select at least one package to download');
      return;
    }

    setLoading(true);
    setLoadingMessage('Downloading packages...');

    try {
      await downloadMultiplePackages(selected);
    } catch (error) {
      console.error('Download error:', error);
      alert('Error downloading packages');
    } finally {
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleClearAll = async () => {
    if (confirm('Are you sure you want to clear all packages?')) {
      setLoading(true);
      try {
        await clearPackagesFromDb();
        setPackages([]);
        setSelectedPackages(new Set());
      } catch (error) {
        console.error('Error clearing packages:', error);
        alert('Error clearing packages');
      } finally {
        setLoading(false);
      }
    }
  };

  const vulnerableCount = packages.filter((pkg) => pkg.has_vulnerabilities).length;
  const secureCount = packages.length - vulnerableCount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">NuGet Package Manager</h1>
          </div>
          <p className="text-gray-600">
            Upload a CSV file to analyze NuGet packages, check for vulnerabilities, and download
            them
          </p>
        </div>

        {packages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Packages</p>
                  <p className="text-2xl font-bold text-gray-900">{packages.length}</p>
                </div>
                <Package className="w-10 h-10 text-blue-500" />
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Secure Packages</p>
                  <p className="text-2xl font-bold text-green-600">{secureCount}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-xl">✓</span>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">With Vulnerabilities</p>
                  <p className="text-2xl font-bold text-red-600">{vulnerableCount}</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-xl">!</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <FileUpload onPackagesLoaded={handlePackagesLoaded} />
        </div>

        {loading && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />
              <span className="text-blue-900">{loadingMessage || 'Processing...'}</span>
            </div>
          </div>
        )}

        {packages.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Package List</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadSelected}
                  disabled={selectedPackages.size === 0 || loading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Selected ({selectedPackages.size})
                </button>
                <button
                  onClick={handleClearAll}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </button>
              </div>
            </div>

            <PackageList
              packages={packages}
              selectedPackages={selectedPackages}
              onToggleSelect={handleToggleSelect}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
