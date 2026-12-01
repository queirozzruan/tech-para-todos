const fs = require('node:fs');
const path = require('node:path');
const swaggerAutogen = require('swagger-autogen')({ openapi: '3.0.3' });
const { swaggerConfig } = require('../src/docs/swaggerConfig');

const outputFile = path.resolve(__dirname, '../swagger.json');
const endpointsFiles = [path.resolve(__dirname, '../src/interfaces/http/routes/index.js')];
const { paths, ...baseConfig } = swaggerConfig;

swaggerAutogen(outputFile, endpointsFiles, baseConfig)
  .then(() => {
    const generatedDocument = JSON.parse(fs.readFileSync(outputFile, 'utf8'));
    const completeDocument = { ...generatedDocument, ...swaggerConfig, paths };
    fs.writeFileSync(outputFile, `${JSON.stringify(completeDocument, null, 2)}\n`);
  })
  .catch((error) => {
    console.error('Não foi possível gerar o arquivo Swagger.', error);
    process.exitCode = 1;
  });
