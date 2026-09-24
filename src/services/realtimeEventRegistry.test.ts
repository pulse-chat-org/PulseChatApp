import { processRealtimeEventOnce } from './realtimeEventRegistry';

describe('processRealtimeEventOnce', () => {
  it('shares one handler execution while an event is in flight', async () => {
    const handler = jest.fn(async () => undefined);

    await Promise.all([
      processRealtimeEventOnce('in-flight-event', handler),
      processRealtimeEventOnce('in-flight-event', handler),
    ]);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not process a completed event again', async () => {
    const handler = jest.fn(async () => undefined);

    await processRealtimeEventOnce('completed-event', handler);
    await processRealtimeEventOnce('completed-event', handler);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('allows an event to retry after a failure', async () => {
    const handler = jest
      .fn<Promise<void>, []>()
      .mockRejectedValueOnce(new Error('failed'))
      .mockResolvedValueOnce(undefined);

    await expect(
      processRealtimeEventOnce('retry-event', handler),
    ).rejects.toThrow('failed');
    await expect(
      processRealtimeEventOnce('retry-event', handler),
    ).resolves.toBeUndefined();

    expect(handler).toHaveBeenCalledTimes(2);
  });
});
