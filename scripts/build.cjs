// Run CRA without loading local dotenv files or exposing ambient client variables.
// The CRA 5 env loader obtains its dotenv base from this cached paths module.
for (const key of Object.keys(process.env)) {
  if (/^REACT_APP_/i.test(key)) delete process.env[key];
}
require('react-scripts/config/paths').dotenv = __filename + '/.env';
require('react-scripts/scripts/build');
