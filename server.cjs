const {createServer} = require('node:http');
const next = require('next');
const app = next({dev:false,dir:__dirname});
app.prepare().then(() => {
  const handler = app.getRequestHandler();
  createServer((req,res) => handler(req,res)).listen(process.env.PORT || 3000);
}).catch((err) => {
  console.error('PI CARNET startup failed:',err.message);
  process.exitCode = 1;
});
