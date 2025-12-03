import { supabase, NuGetPackage, Vulnerability } from '../lib/supabase';

const NUGET_API_BASE = 'https://api.nuget.org/v3';

interface NuGetSearchResult {
  data: Array<{
    id: string;
    version: string;
    description: string;
    authors: string[];
    totalDownloads: number;
    versions: Array<{
      version: string;
      downloads: number;
    }>;
  }>;
}

interface NuGetVersionInfo {
  catalogEntry?: {
    version: string;
    description: string;
    authors: string;
    packageContent?: string;
    vulnerabilities?: Array<{
      severity: string;
      advisoryUrl: string;
    }>;
  };
  packageContent?: string;
}

export async function fetchPackageInfo(packageName: string, version: string): Promise<NuGetPackage | null> {
  try {
    const searchUrl = `${NUGET_API_BASE}/registration5-gz-semver2/${packageName.toLowerCase()}/index.json`;
    const response = await fetch(searchUrl);

    if (!response.ok) {
      console.error(`Failed to fetch package info for ${packageName}`);
      return null;
    }

    const data = await response.json();

    let packageInfo: NuGetVersionInfo | null = null;
    let downloadUrl = '';

    if (data.items && data.items.length > 0) {
      for (const item of data.items) {
        if (item.items) {
          const versionItem = item.items.find((v: NuGetVersionInfo) =>
            v.catalogEntry?.version === version
          );
          if (versionItem) {
            packageInfo = versionItem;
            downloadUrl = versionItem.packageContent || versionItem.catalogEntry?.packageContent || '';
            break;
          }
        }
      }
    }

    if (!packageInfo?.catalogEntry) {
      downloadUrl = `https://www.nuget.org/api/v2/package/${packageName}/${version}`;
      return {
        package_name: packageName,
        version: version,
        filename: `${packageName.toLowerCase()}.${version}.nupkg`,
        download_url: downloadUrl,
        description: 'Package information not available',
        authors: 'Unknown',
        total_downloads: 0,
        vulnerabilities: [],
        has_vulnerabilities: false,
        last_checked: new Date().toISOString(),
      };
    }

    const vulnerabilities: Vulnerability[] = packageInfo.catalogEntry.vulnerabilities?.map(v => ({
      severity: v.severity || 'Unknown',
      advisory_url: v.advisoryUrl || '',
      title: `${v.severity} severity vulnerability`,
    })) || [];

    return {
      package_name: packageName,
      version: version,
      filename: `${packageName.toLowerCase()}.${version}.nupkg`,
      download_url: downloadUrl || `https://www.nuget.org/api/v2/package/${packageName}/${version}`,
      description: packageInfo.catalogEntry.description || '',
      authors: packageInfo.catalogEntry.authors || 'Unknown',
      total_downloads: 0,
      vulnerabilities,
      has_vulnerabilities: vulnerabilities.length > 0,
      last_checked: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error fetching package ${packageName}:`, error);
    return {
      package_name: packageName,
      version: version,
      filename: `${packageName.toLowerCase()}.${version}.nupkg`,
      download_url: `https://www.nuget.org/api/v2/package/${packageName}/${version}`,
      description: 'Error fetching package information',
      authors: 'Unknown',
      total_downloads: 0,
      vulnerabilities: [],
      has_vulnerabilities: false,
      last_checked: new Date().toISOString(),
    };
  }
}

export async function savePackageToDb(pkg: NuGetPackage): Promise<void> {
  const { error } = await supabase
    .from('nuget_packages')
    .upsert({
      package_name: pkg.package_name,
      version: pkg.version,
      filename: pkg.filename,
      download_url: pkg.download_url,
      description: pkg.description,
      authors: pkg.authors,
      total_downloads: pkg.total_downloads,
      vulnerabilities: pkg.vulnerabilities,
      has_vulnerabilities: pkg.has_vulnerabilities,
      last_checked: pkg.last_checked,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'package_name,version',
    });

  if (error) {
    console.error('Error saving package:', error);
    throw error;
  }
}

export async function getPackagesFromDb(): Promise<NuGetPackage[]> {
  const { data, error } = await supabase
    .from('nuget_packages')
    .select('*')
    .order('package_name', { ascending: true });

  if (error) {
    console.error('Error fetching packages:', error);
    throw error;
  }

  return data || [];
}

export async function clearPackagesFromDb(): Promise<void> {
  const { error } = await supabase
    .from('nuget_packages')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (error) {
    console.error('Error clearing packages:', error);
    throw error;
  }
}

export function parsePackageName(packageString: string): { name: string; version: string } | null {
  const parts = packageString.split('/');
  if (parts.length !== 2) {
    return null;
  }
  return {
    name: parts[0].trim(),
    version: parts[1].trim(),
  };
}
