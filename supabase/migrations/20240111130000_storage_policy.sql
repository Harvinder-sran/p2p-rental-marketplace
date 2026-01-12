-- Allow authenticated users to upload files to 'item-images' bucket
CREATE POLICY "Authenticated users can upload item images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'item-images' );

-- Allow public to view images (if not already covered by "Public bucket" setting)
CREATE POLICY "Public can view item images"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'item-images' );
