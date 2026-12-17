const {execSync} = require('child_process');
const out = execSync('npx react-native config', {
  cwd: require('path').join(__dirname, '..'),
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
});
const j = JSON.parse(out);
const k = j.dependencies['react-native-keychain'];
process.stdout.write(
  JSON.stringify(
    {
      linked: Boolean(k),
      android: Boolean(k?.platforms?.android),
      ios: Boolean(k?.platforms?.ios),
      root: k?.root || null,
    },
    null,
    2,
  ),
);
