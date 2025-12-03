import { AlertTriangle, CheckCircle, Package, Download } from 'lucide-react';
import { NuGetPackage } from '../lib/supabase';

interface PackageListProps {
  packages: NuGetPackage[];
  selectedPackages: Set<string>;
  onToggleSelect: (packageId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export function PackageList({
  packages,
  selectedPackages,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
}: PackageListProps) {
  if (packages.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <p>No packages loaded. Upload a CSV file to get started.</p>
      </div>
    );
  }

  const allSelected = packages.length > 0 && selectedPackages.size === packages.length;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {selectedPackages.size} of {packages.length} packages selected
        </div>
        <div className="space-x-2">
          <button
            onClick={onSelectAll}
            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
          >
            Select All
          </button>
          <button
            onClick={onDeselectAll}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            Deselect All
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {packages.map((pkg) => (
          <div
            key={pkg.id || `${pkg.package_name}-${pkg.version}`}
            className={`border rounded-lg p-4 transition-all ${
              selectedPackages.has(pkg.id!)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selectedPackages.has(pkg.id!)}
                onChange={() => onToggleSelect(pkg.id!)}
                className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{pkg.package_name}</h3>
                    <p className="text-sm text-gray-600">Version: {pkg.version}</p>
                  </div>

                  {pkg.has_vulnerabilities ? (
                    <div className="flex items-center gap-1 text-red-600 text-sm font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Vulnerabilities</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                      <CheckCircle className="w-4 h-4" />
                      <span>Secure</span>
                    </div>
                  )}
                </div>

                {pkg.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{pkg.description}</p>
                )}

                {pkg.authors && (
                  <p className="text-xs text-gray-500 mt-1">By: {pkg.authors}</p>
                )}

                {pkg.vulnerabilities && pkg.vulnerabilities.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {pkg.vulnerabilities.map((vuln, index) => (
                      <div
                        key={index}
                        className="text-xs bg-red-50 border border-red-200 rounded p-2"
                      >
                        <span className="font-semibold text-red-800">
                          {vuln.severity.toUpperCase()}
                        </span>
                        {vuln.advisory_url && (
                          <a
                            href={vuln.advisory_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 text-blue-600 hover:underline"
                          >
                            View Advisory
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
