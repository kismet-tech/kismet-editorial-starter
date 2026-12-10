/** Local fixture only: never delivers, persists, or reports a real Forms receipt. */
export async function acceptSampleEnquiry(request, mode) {
    const headers = { 'Cache-Control': 'no-store' };
    if (mode !== 'test')
        return Response.json(
            { error: 'Sample enquiries are disabled. Configure a production Forms handler.' },
            { status: 503, headers }
        );
    if (request.headers.get('origin') !== new URL(request.url).origin)
        return Response.json({ error: 'Origin rejected' }, { status: 403, headers });
    const body = await request.text();
    if (body.length > 4096)
        return Response.json({ error: 'Enquiry too large' }, { status: 413, headers });
    let input;
    try {
        input = JSON.parse(body);
    } catch {
        return Response.json({ error: 'Invalid enquiry' }, { status: 400, headers });
    }
    if (
        !input ||
        typeof input.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ||
        typeof input.message !== 'string' ||
        !input.message.trim()
    )
        return Response.json({ error: 'Email and message are required' }, { status: 400, headers });
    return Response.json(
        { sample: true, message: 'Sample enquiry received. Nothing was sent or stored.' },
        { headers }
    );
}
