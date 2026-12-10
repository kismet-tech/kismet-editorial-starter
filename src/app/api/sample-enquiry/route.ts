import { kismetDataConfig } from '@/lib/kismet/config';
import { acceptSampleEnquiry } from '@/lib/sample-enquiry.mjs';

export async function POST(request: Request) {
    return acceptSampleEnquiry(request, kismetDataConfig.mode);
}
