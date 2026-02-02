import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import type { Context } from 'hono'
import { getConnInfo } from '@hono/node-server/conninfo'
import { ipRestriction } from 'hono/ip-restriction'

const app = new Hono()

function use_x_forwarded_for(c: Context) {
  const c_info = getConnInfo(c);
  const xForwardedFor = c.req.header('X-Forwarded-For')?.split(',')[0];
  const r = {
    remote: {
      address: xForwardedFor ? xForwardedFor : c_info.remote.address,
      port: c_info.remote.port,
      addressType: xForwardedFor ? "IPv4" : c_info.remote.addressType,
    },
  }

  return r
}

// only users on the 192.168.1.0/24 network can access /flag
app.use(
  '/flag',
  ipRestriction(use_x_forwarded_for, {
    denyList: [],
    allowList: ['192.168.1.0/24'],
  })
)

app.get('/', (c) => {
  return c.text(`meow :)`)
})

app.get('/flag', (c) => {

  const c_info = getConnInfo(c);
  const remote_address = c_info.remote.address;

  return c.text(`Flag: <redacted>`)
})

serve({
  fetch: app.fetch,
  port: 3000,
  hostname: '0.0.0.0'
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
