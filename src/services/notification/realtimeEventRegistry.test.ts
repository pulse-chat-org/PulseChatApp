import { shareInFlightRealtimeOperation } from './realtimeEventRegistry';

describe('shareInFlightRealtimeOperation', () => {
  it('shares one handler execution while an event is in flight', async () => {
    const handler = jest.fn(async () => undefined);

    await Promise.all([
      shareInFlightRealtimeOperation('in-flight-event', handler),
      shareInFlightRealtimeOperation('in-flight-event', handler),
    ]);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('allows a completed operation to run again', async () => {
    const handler = jest.fn(async () => undefined);

    await shareInFlightRealtimeOperation('completed-event', handler);
    await shareInFlightRealtimeOperation('completed-event', handler);

    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('allows an event to retry after a failure', async () => {
    const handler = jest
      .fn<Promise<void>, []>()
      .mockRejectedValueOnce(new Error('failed'))
      .mockResolvedValueOnce(undefined);

    await expect(
      shareInFlightRealtimeOperation('retry-event', handler),
    ).rejects.toThrow('failed');
    await expect(
      shareInFlightRealtimeOperation('retry-event', handler),
    ).resolves.toBeUndefined();

    expect(handler).toHaveBeenCalledTimes(2);
  });
});
