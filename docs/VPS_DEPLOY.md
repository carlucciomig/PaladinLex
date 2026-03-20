# 🚀 Guida Deploy su VPS

## Prerequisiti
- VPS Ubuntu 22.04 LTS (Hetzner, OVH, ecc.) — min. 2 vCPU / 4GB RAM
- Dominio puntato al VPS
- Accesso SSH root o utente sudo

---

## 1. Setup Server

```bash
# Aggiorna sistema
apt update && apt upgrade -y

# Installa dipendenze
apt install -y git curl nginx certbot python3-certbot-nginx ufw

# Installa Docker
curl -fsSL https://get.docker.com | sh
systemctl enable docker && systemctl start docker

# Installa Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Firewall
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

---

## 2. Deploy Applicazione

```bash
# Clona il repo
cd /opt
git clone https://github.com/TUO-USERNAME/paladin-lex.git
cd paladin-lex

# Configura variabili d'ambiente
cp .env.example .env
nano .env
# → Inserisci ANTHROPIC_API_KEY e altri valori

# Avvia i container
docker-compose up -d --build

# Verifica che tutto funzioni
docker-compose ps
docker-compose logs -f
```

---

## 3. Configura Nginx come Reverse Proxy

```bash
# Crea configurazione Nginx
cat > /etc/nginx/sites-available/paladinlex << 'EOF'
server {
    server_name tuodominio.com www.tuodominio.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 120s;  # importante per SSE streaming

        # SSE headers
        proxy_set_header Connection '';
        proxy_http_version 1.1;
        chunked_transfer_encoding on;
        proxy_buffering off;
        proxy_cache off;
    }
}
EOF

# Abilita sito
ln -s /etc/nginx/sites-available/paladinlex /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

---

## 4. SSL con Let's Encrypt

```bash
certbot --nginx -d tuodominio.com -d www.tuodominio.com
# Segui le istruzioni. Il rinnovo è automatico.
```

---

## 5. Aggiornamenti

```bash
cd /opt/paladin-lex
git pull
docker-compose up -d --build
```

---

## 6. Monitoring (opzionale)

```bash
# Logs in tempo reale
docker-compose logs -f backend

# Stato container
docker-compose ps

# Health check
curl https://tuodominio.com/health
```

---

## Struttura Porte

| Servizio  | Porta Interna | Esposta Esternamente |
|-----------|---------------|----------------------|
| Backend   | 8000          | Via Nginx /api/*     |
| Frontend  | 5173          | Via Nginx /          |
| Nginx     | 80 / 443      | ✅ Pubblica           |
