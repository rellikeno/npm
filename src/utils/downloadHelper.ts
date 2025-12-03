import JSZip from 'jszip';
import { NuGetPackage } from '../lib/supabase';

export async function downloadPackage(pkg: NuGetPackage): Promise<void> {
  if (!pkg.download_url) {
    alert('Download URL not available for this package');
    return;
  }

  try {
    const response = await fetch(pkg.download_url);
    if (!response.ok) {
      throw new Error('Download failed');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pkg.filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('Download error:', error);
    alert('Failed to download package. Please try downloading directly from NuGet.org');
  }
}

export async function downloadMultiplePackages(packages: NuGetPackage[]): Promise<void> {
  if (packages.length === 0) {
    alert('No packages selected');
    return;
  }

  if (packages.length === 1) {
    await downloadPackage(packages[0]);
    return;
  }

  try {
    const zip = new JSZip();

    for (const pkg of packages) {
      if (!pkg.download_url) continue;

      try {
        const response = await fetch(pkg.download_url);
        if (response.ok) {
          const blob = await response.blob();
          zip.file(pkg.filename, blob);
        }
      } catch (error) {
        console.error(`Failed to fetch ${pkg.filename}:`, error);
      }
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = window.URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nuget-packages-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('Error creating zip:', error);
    alert('Failed to create zip file');
  }
}
