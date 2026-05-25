# 📍 My Location — React Native / Expo

Projeto desenvolvido para a disciplina de Soluções Mobile — UNISATC.

## Objetivo

App para capturar e salvar a localização atual do usuário com persistência local usando SQLite.

---

## Funcionalidades implementadas

### ✅ 1. Dark Mode com AsyncStorage
- O usuário pode alternar entre modo claro e escuro pelo toggle no topo da tela
- A preferência é salva com `@react-native-async-storage/async-storage` na chave `@myLocation:darkMode`
- Ao reabrir o app, o tema preferido é restaurado automaticamente

### ✅ 2. Permissões de localização com expo-location
- Ao capturar a localização, o app solicita a permissão `ACCESS_FINE_LOCATION`
- Caso negada, exibe um alerta informativo
- Usa `Location.getCurrentPositionAsync` com alta precisão
- Tenta realizar geocodificação reversa para exibir o endereço junto às coordenadas

### ✅ 3. Persistência de localizações com expo-sqlite
- Banco de dados `myLocation.db` criado automaticamente na primeira execução
- Tabela `locations` com: `id`, `latitude`, `longitude`, `address`, `created_at`
- **Cada nova localização capturada é inserida no banco e exibida imediatamente na lista**
- **Ao abrir o app, todos os dados são recuperados do banco e exibidos na tela**
- É possível remover localizações individualmente ou limpar todas

---

## Estrutura do projeto

```
myLocation/
├── App.js                        # Entry point, envolve com ThemeProvider
├── app.json                      # Config do Expo (permissões, plugins)
├── src/
│   ├── contexts/
│   │   └── ThemeContext.js       # Context de tema + AsyncStorage
│   ├── database/
│   │   └── database.js           # Operações SQLite (insert, select, delete)
│   ├── screens/
│   │   └── HomeScreen.js         # Tela principal
│   └── components/
│       └── LocationCard.js       # Card de cada localização
```

---

## Como executar

### Pré-requisitos
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app no celular (Android ou iOS)

### Instalação

```bash
# Clone ou extraia o projeto
cd myLocation

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npx expo start
```

### Testando no celular
1. Escaneie o QR Code com o app **Expo Go**
2. Conceda a permissão de localização quando solicitada
3. Pressione **"Capturar Localização Atual"**
4. A localização será salva e exibida na lista
5. Alterne o tema claro/escuro pelo switch no topo

---

## Dependências principais

| Pacote | Uso |
|--------|-----|
| `@react-native-async-storage/async-storage` | Persistência do tema dark mode |
| `expo-location` | Permissões e captura de localização |
| `expo-sqlite` | Banco de dados local SQLite |

---

## Publicação no GitHub

```bash
git init
git add .
git commit -m "feat: implementa My Location com dark mode, expo-location e SQLite"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/myLocation.git
git push -u origin main
```
