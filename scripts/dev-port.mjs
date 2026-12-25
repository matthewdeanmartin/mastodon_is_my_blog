import { createServer } from 'node:net';

// Match Angular's localhost binding. Only an occupied port warrants a retry.
let port = Number(process.argv[2] ?? 4201);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Frontend port must be an integer between 1 and 65535');
}
for (;;) {
  const available = await new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') resolve(false);
      else reject(error);
    });
    server.listen(port, 'localhost', () => server.close(() => resolve(true)));
  });
  if (available) break;
  if (++port > 65535) throw new Error('No available frontend port');
}
console.log(port);
