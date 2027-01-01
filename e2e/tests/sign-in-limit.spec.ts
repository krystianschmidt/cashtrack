import { randomInt, randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

test('wrong passwords are limited, whatever address a client invents', async ({ request }) => {
  await request.get('/api/auth/session'); // brings the CSRF token
  const { cookies } = await request.storageState();
  const token = cookies.find(cookie => cookie.name === 'XSRF-TOKEN')!.value;
  const username = randomUUID().slice(0, 20);
  const address = `10.0.${randomInt(256)}.${randomInt(256)}`; // stays blocked for some minutes

  const statuses: number[] = [];
  for (let attempt = 1; attempt <= 11; attempt++) {
    const response = await request.post('/api/auth/login', {
      data: { username, password: 'wrong' },
      headers: {
        'X-XSRF-TOKEN': token,
        // The reverse proxy of the server appends the real address to what the client sends
        'X-Forwarded-For': `203.0.113.${attempt}, ${address}`,
      },
    });
    statuses.push(response.status());
  }
  expect(statuses).toEqual([...Array(10).fill(401), 429]);
});
