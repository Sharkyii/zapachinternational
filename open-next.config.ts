import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: pages are rendered on request (getServerSideProps),
// so no R2 bucket is needed and the site stays on the free plan.
export default defineCloudflareConfig();
