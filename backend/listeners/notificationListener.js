const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async (event) => {
  try {
    console.log('[NOTIFY] start', new Date().toISOString());
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} ${event.trackingId}`);
  } catch (error) {
    console.error('[NOTIFY] listener error', error.message);
  }
});
