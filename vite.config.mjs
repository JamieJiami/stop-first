import {api} from './server/api.mjs'
function install(server){server.middlewares.use(api())}
export default {server:{host:'0.0.0.0'},preview:{host:'0.0.0.0'},plugins:[{name:'local-analysis',configureServer:install,configurePreviewServer:install}]}
