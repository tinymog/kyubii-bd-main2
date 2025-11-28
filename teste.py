import json

# Leia o arquivo perfil_dados.json
try:
    with open('perfil_dados.json', 'r', encoding='utf-8') as f:
        dados = json.load(f)
        print("📊 Conteúdo completo de perfil_dados.json:")
        print(json.dumps(dados, indent=2))
except FileNotFoundError:
    print("❌ Arquivo perfil_dados.json não existe!")
except Exception as e:
    print(f"❌ Erro: {e}")
