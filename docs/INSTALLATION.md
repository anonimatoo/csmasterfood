# Instalação para validação

Use Git, Node 24 e npm. Em uma estação de teste, execute os comandos abaixo em um diretório novo.

```sh
git clone -b develop https://github.com/anonimatoo/csmasterfood.git
cd csmasterfood
git remote add upstream https://github.com/FreeOpenSourcePOS/FloCafe.git
git remote set-url --push upstream DISABLED
npm ci --ignore-scripts
npm run postinstall
npm ci --prefix frontend
npm run build
npm run build:frontend
npx --no-install electron .
```

Para gerar o instalador em Windows x64, execute `npx --no-install electron-builder --win nsis --x64 --publish never`. O arquivo esperado é release/CS-Master-Food-Setup.exe. No Linux x64 use `npx --no-install electron-builder --linux AppImage --x64 --publish never`. A plataforma precisa dispor dos binários nativos correspondentes. Verifique a carga de SQLite antes de adotar outra arquitetura.

O canal do aplicativo aponta para anonimatoo/csmasterfood. Não gere tags de lançamento enquanto os fluxos originais de publicação não forem revisados. Nunca desative proteções do sistema para instalar pacotes sem assinatura.
