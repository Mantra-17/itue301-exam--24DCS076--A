const parcelEvents = require('../events/parcelEvents');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Pretend to send an SMS. A real SMS gateway call would take about this long.
async function sendBookingSms({ trackingId, destinationCity, email }) {
  console.log(`[NOTIFY] start ${new Date().toISOString()} -> ${email} | ${trackingId} to ${destinationCity}`);
  await wait(2000);
  console.log(`[NOTIFY] done  ${new Date().toISOString()} -> ${email} | ${trackingId}`);
}

parcelEvents.on('parcel-booked', async (data) => {
  // Errors are caught here so a failed notification never crashes the server
  try {
    await sendBookingSms(data);
  } catch (err) {
    console.error(`[NOTIFY] failed for ${data.trackingId}: ${err.message}`);
  }
});
