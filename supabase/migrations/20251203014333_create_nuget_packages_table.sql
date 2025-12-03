/*
  # Create NuGet Packages Table

  1. New Tables
    - `nuget_packages`
      - `id` (uuid, primary key)
      - `package_name` (text) - Name of the NuGet package
      - `version` (text) - Version of the package
      - `filename` (text) - Original filename
      - `download_url` (text) - URL to download the package
      - `description` (text) - Package description
      - `authors` (text) - Package authors
      - `total_downloads` (bigint) - Total download count
      - `vulnerabilities` (jsonb) - Array of vulnerability data
      - `has_vulnerabilities` (boolean) - Quick check for vulnerabilities
      - `last_checked` (timestamptz) - Last time package was checked
      - `created_at` (timestamptz) - When record was created
      - `updated_at` (timestamptz) - When record was last updated

  2. Security
    - Enable RLS on `nuget_packages` table
    - Add policy for public read access (no auth required for this tool)
    - Add policy for public insert/update access
*/

CREATE TABLE IF NOT EXISTS nuget_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_name text NOT NULL,
  version text NOT NULL,
  filename text NOT NULL,
  download_url text,
  description text,
  authors text,
  total_downloads bigint DEFAULT 0,
  vulnerabilities jsonb DEFAULT '[]'::jsonb,
  has_vulnerabilities boolean DEFAULT false,
  last_checked timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(package_name, version)
);

ALTER TABLE nuget_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access"
  ON nuget_packages
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert access"
  ON nuget_packages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update access"
  ON nuget_packages
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access"
  ON nuget_packages
  FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_nuget_packages_name_version ON nuget_packages(package_name, version);
CREATE INDEX IF NOT EXISTS idx_nuget_packages_has_vulnerabilities ON nuget_packages(has_vulnerabilities);
