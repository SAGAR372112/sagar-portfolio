const basePath = process.env.GITHUB_ACTIONS === 'true' ? '/sagar-portfolio' : ''
export default {
  output: 'export',
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false
}
