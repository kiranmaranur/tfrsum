const webpack = require('webpack');
const { version } = require('../package.json');
const appConfig = require('../src/assets/data/configSetting.json');
const myOrgEnvRegex = /^TZ_UM_/i;

function getClientEnvironment() {
  const envVars = {};
  for (const key in process.env) {
    if (myOrgEnvRegex.test(key)) {
      envVars[key] = process.env[key];
    }
  }
  envVars['TZ_UM_VERSION'] = version;
  console.log('envVars',JSON.stringify(envVars));
  return {
    'process.env': JSON.stringify(envVars),
  };
}

module.exports = (config, options, context) => {
  // Overwrite the mode set by Angular if the NODE_ENV is set
  config.mode = process.env.NODE_ENV || config.mode;
  config.plugins.push(new webpack.DefinePlugin(getClientEnvironment()));
  console.log('TZ_UM_TANGO=', process.env.TZ_UM_TANGO);
  console.log('TZ_UM_VERSION=', process.env.TZ_UM_VERSION, process.env.TZ_UM_MODE);
  console.log('TZ_UM_API_URL=',process.env.TZ_UM_API_URL, ' @@@');
  console.log('TZ_UM_LDAP_SERVICE_CALL=',process.env.TZ_UM_LDAP_SERVICE_CALL);
  const theme = process.env.TZ_UM_TANGO
  console.log('TZ_Theme',theme)
  const injectLessVars = (rules) => {
    rules.forEach(rule => {
      if (rule.oneOf) {
        injectLessVars(rule.oneOf);
      } else if (rule.rules) {
        injectLessVars(rule.rules); 
      } else if (Array.isArray(rule.use)) {
        rule.use.forEach(loader => { 
          if (
            typeof loader === 'object' &&
            loader.loader &&
            loader.loader.includes('less-loader')
          ) {  
            loader.options = loader.options || {};
            loader.options.lessOptions = loader.options.lessOptions || {};
            loader.options.lessOptions.modifyVars = {
              '@theme': theme, 
              '@debug':"YES"
            };
            loader.options.lessOptions.javascriptEnabled = true;
          }
        });
      }
    });
  };
  
  

  if (config.module && config.module.rules) {
    injectLessVars(config.module.rules);
  }
  // console.log('webpack @@@ ',config, ' @@@');
  // console.log('Version', version)
  return config;
};
