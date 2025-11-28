// ═══════════════════════════════════════════════════════════════════
// KYUBII - SISTEMA COMPLETO DE CONTAS E COMUNIDADES LOCAIS
// Versão 1.0 - Funcionalmente Completo
// ═══════════════════════════════════════════════════════════════════

// ==================== 1. AUTENTICAÇÃO LOCAL ====================

class AuthLocal {
  constructor() {
    this.usuarioAtual = localStorage.getItem('usuarioLogado');
    this.init();
  }

  init() {
    console.log('🔐 Inicializando sistema de autenticação');
    this.verificarLogin();
  }

  verificarLogin() {
    const usuario = this.getUsuarioLogado();
    console.log('👤 Usuário atual:', usuario ? usuario.nome : 'Nenhum');
    return usuario;
  }

  fazerLogin(email, senha) {
    try {
      email = email.toLowerCase().trim();
      const usuarios = this.carregarUsuarios();
      
      const usuario = Object.values(usuarios).find(u => u.email === email);
      
      if (!usuario) {
        return { sucesso: false, erro: 'Usuário não encontrado' };
      }

      if (!this.verificarSenha(senha, usuario.senha)) {
        return { sucesso: false, erro: 'Senha incorreta' };
      }

      const usuarioSessao = {
        id: usuario.id,
        email: usuario.email,
        nome: usuario.nome,
        nivel: usuario.nivel,
        avatar: usuario.avatar,
        conexoes: usuario.conexoes,
        comunidades: usuario.comunidades,
        amigos: usuario.amigos,
        bio: usuario.bio
      };

      localStorage.setItem('usuarioLogado', JSON.stringify(usuarioSessao));
      localStorage.setItem('emailAtivo', email);
      
      console.log('✅ Login realizado:', usuario.nome);
      return { sucesso: true, usuario: usuarioSessao };

    } catch (erro) {
      console.error('❌ Erro no login:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  fazerCadastro(nome, email, senha) {
    try {
      email = email.toLowerCase().trim();
      const usuarios = this.carregarUsuarios();

      const existe = Object.values(usuarios).find(u => u.email === email);
      if (existe) {
        return { sucesso: false, erro: 'Email já registrado' };
      }

      const novoUsuario = {
        id: 'user_' + Date.now(),
        nome: nome.trim(),
        email: email,
        senha: this.hashSenha(senha),
        nivel: 1,
        experiencia: 0,
        avatar: this.gerarAvatarUrl(nome),
        dataCriacao: new Date().toISOString(),
        ultimoAcesso: new Date().toISOString(),
        conexoes: {
          steam: null,
          discord: null,
          spotify: null
        },
        comunidades: [],
        amigos: [],
        bio: '',
        jogosOtimistas: [],
        atividades: []
      };

      usuarios[novoUsuario.id] = novoUsuario;
      this.salvarUsuarios(usuarios);

      console.log('✅ Cadastro realizado:', nome);
      return { sucesso: true, usuario: novoUsuario };

    } catch (erro) {
      console.error('❌ Erro no cadastro:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  fazerLogout() {
    localStorage.removeItem('usuarioLogado');
    localStorage.removeItem('emailAtivo');
    console.log('🚪 Logout realizado');
    return true;
  }

  getUsuarioLogado() {
    const dados = localStorage.getItem('usuarioLogado');
    return dados ? JSON.parse(dados) : null;
  }

  hashSenha(senha) {
    let hash = 0;
    for (let i = 0; i < senha.length; i++) {
      const char = senha.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  verificarSenha(senha, hashArmazenado) {
    return this.hashSenha(senha) === hashArmazenado;
  }

  gerarAvatarUrl(nome) {
    const letra = nome.charAt(0).toUpperCase();
    const cores = ['7a3df5', 'a64eff', 'c699ff', '4800bd'];
    const cor = cores[Math.floor(Math.random() * cores.length)];
    return `https://ui-avatars.com/api/?name=${letra}&background=${cor}&color=fff&bold=true`;
  }

  carregarUsuarios() {
    try {
      const dados = localStorage.getItem('usuarios_dados');
      return dados ? JSON.parse(dados) : {};
    } catch (erro) {
      console.error('Erro ao carregar usuários:', erro);
      return {};
    }
  }

  salvarUsuarios(usuarios) {
    localStorage.setItem('usuarios_dados', JSON.stringify(usuarios));
    console.log('💾 Usuários salvos');
  }

  atualizarPerfil(idUsuario, dados) {
    try {
      const usuarios = this.carregarUsuarios();
      if (!usuarios[idUsuario]) {
        return { sucesso: false, erro: 'Usuário não encontrado' };
      }

      usuarios[idUsuario] = {
        ...usuarios[idUsuario],
        ...dados,
        ultimoAcesso: new Date().toISOString()
      };

      this.salvarUsuarios(usuarios);

      const usuarioAtual = this.getUsuarioLogado();
      if (usuarioAtual && usuarioAtual.id === idUsuario) {
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarios[idUsuario]));
      }

      console.log('✅ Perfil atualizado');
      return { sucesso: true, usuario: usuarios[idUsuario] };

    } catch (erro) {
      console.error('❌ Erro ao atualizar perfil:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  adicionarAmigo(idUsuario, idAmigo) {
    try {
      const usuarios = this.carregarUsuarios();
      
      if (!usuarios[idUsuario] || !usuarios[idAmigo]) {
        return { sucesso: false, erro: 'Usuário não encontrado' };
      }

      if (usuarios[idUsuario].amigos.includes(idAmigo)) {
        return { sucesso: false, erro: 'Já é amigo' };
      }

      usuarios[idUsuario].amigos.push(idAmigo);
      usuarios[idAmigo].amigos.push(idUsuario);
      
      this.salvarUsuarios(usuarios);
      console.log('✅ Amigo adicionado');
      return { sucesso: true };

    } catch (erro) {
      console.error('❌ Erro ao adicionar amigo:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  removerAmigo(idUsuario, idAmigo) {
    try {
      const usuarios = this.carregarUsuarios();
      
      if (!usuarios[idUsuario] || !usuarios[idAmigo]) {
        return { sucesso: false, erro: 'Usuário não encontrado' };
      }

      usuarios[idUsuario].amigos = usuarios[idUsuario].amigos.filter(id => id !== idAmigo);
      usuarios[idAmigo].amigos = usuarios[idAmigo].amigos.filter(id => id !== idUsuario);
      
      this.salvarUsuarios(usuarios);
      console.log('✅ Amigo removido');
      return { sucesso: true };

    } catch (erro) {
      console.error('❌ Erro ao remover amigo:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  listarAmigos(idUsuario) {
    try {
      const usuarios = this.carregarUsuarios();
      const usuario = usuarios[idUsuario];
      
      if (!usuario) return [];

      return usuario.amigos.map(idAmigo => ({
        id: idAmigo,
        nome: usuarios[idAmigo]?.nome,
        avatar: usuarios[idAmigo]?.avatar,
        nivel: usuarios[idAmigo]?.nivel,
        online: this.estaOnline(idAmigo)
      }));

    } catch (erro) {
      console.error('Erro ao listar amigos:', erro);
      return [];
    }
  }

  estaOnline(idUsuario) {
    try {
      const usuarios = this.carregarUsuarios();
      const usuario = usuarios[idUsuario];
      if (!usuario) return false;

      const ultimoAcesso = new Date(usuario.ultimoAcesso);
      const agora = new Date();
      const minutos = (agora - ultimoAcesso) / (1000 * 60);

      return minutos < 5;

    } catch (erro) {
      return false;
    }
  }

  registrarAtividade(idUsuario, tipo, dados) {
    try {
      const usuarios = this.carregarUsuarios();
      if (!usuarios[idUsuario]) return false;

      const atividade = {
        id: 'ativ_' + Date.now(),
        tipo: tipo,
        dados: dados,
        timestamp: new Date().toISOString()
      };

      usuarios[idUsuario].atividades.push(atividade);
      
      if (usuarios[idUsuario].atividades.length > 50) {
        usuarios[idUsuario].atividades = usuarios[idUsuario].atividades.slice(-50);
      }

      this.salvarUsuarios(usuarios);
      console.log('📝 Atividade registrada:', tipo);
      return true;

    } catch (erro) {
      console.error('Erro ao registrar atividade:', erro);
      return false;
    }
  }
}

const auth = new AuthLocal();

// ==================== 2. SISTEMA DE COMUNIDADES ====================

class ComunidadesLocal {
  constructor() {
    this.comunidades = this.carregarComunidades();
    this.usuarioAtual = auth.getUsuarioLogado();
    this.init();
  }

  init() {
    console.log('🏘️ Inicializando sistema de comunidades locais');
  }

  criarComunidade(nome, descricao, logo) {
    try {
      const usuarios = auth.carregarUsuarios();
      
      const novaComunidade = {
        id: 'com_' + Date.now(),
        nome: nome.trim(),
        descricao: descricao.trim(),
        logo: logo || this.gerarLogoUrl(nome),
        criadorId: this.usuarioAtual.id,
        criadorNome: this.usuarioAtual.nome,
        dataCriacao: new Date().toISOString(),
        membros: [this.usuarioAtual.id],
        moderadores: [this.usuarioAtual.id],
        atividades: [],
        postagens: [],
        regras: []
      };

      this.comunidades.push(novaComunidade);
      this.salvarComunidades();

      usuarios[this.usuarioAtual.id].comunidades.push(novaComunidade.id);
      auth.salvarUsuarios(usuarios);

      auth.registrarAtividade(
        this.usuarioAtual.id,
        'comunidade_criada',
        { comunidadeId: novaComunidade.id, comunidadeNome: nome }
      );

      console.log('✅ Comunidade criada:', nome);
      return { sucesso: true, comunidade: novaComunidade };

    } catch (erro) {
      console.error('❌ Erro ao criar comunidade:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  entrarComunidade(idComunidade) {
    try {
      const usuarios = auth.carregarUsuarios();
      const comunidade = this.comunidades.find(c => c.id === idComunidade);

      if (!comunidade) {
        return { sucesso: false, erro: 'Comunidade não encontrada' };
      }

      if (comunidade.membros.includes(this.usuarioAtual.id)) {
        return { sucesso: false, erro: 'Você já é membro' };
      }

      comunidade.membros.push(this.usuarioAtual.id);
      this.salvarComunidades();

      usuarios[this.usuarioAtual.id].comunidades.push(idComunidade);
      auth.salvarUsuarios(usuarios);

      console.log('✅ Entrou em comunidade:', comunidade.nome);
      return { sucesso: true };

    } catch (erro) {
      console.error('❌ Erro ao entrar em comunidade:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  sairComunidade(idComunidade) {
    try {
      const usuarios = auth.carregarUsuarios();
      const comunidade = this.comunidades.find(c => c.id === idComunidade);

      if (!comunidade) {
        return { sucesso: false, erro: 'Comunidade não encontrada' };
      }

      if (!comunidade.membros.includes(this.usuarioAtual.id)) {
        return { sucesso: false, erro: 'Você não é membro' };
      }

      comunidade.membros = comunidade.membros.filter(id => id !== this.usuarioAtual.id);
      comunidade.moderadores = comunidade.moderadores.filter(id => id !== this.usuarioAtual.id);
      this.salvarComunidades();

      usuarios[this.usuarioAtual.id].comunidades = usuarios[this.usuarioAtual.id].comunidades.filter(id => id !== idComunidade);
      auth.salvarUsuarios(usuarios);

      console.log('✅ Saiu de comunidade');
      return { sucesso: true };

    } catch (erro) {
      console.error('❌ Erro ao sair de comunidade:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  obterComunidade(idComunidade) {
    return this.comunidades.find(c => c.id === idComunidade) || null;
  }

  listarComunidadesUsuario(idUsuario) {
    try {
      const usuarios = auth.carregarUsuarios();
      const usuario = usuarios[idUsuario];

      if (!usuario) return [];

      return usuario.comunidades
        .map(idCom => this.obterComunidade(idCom))
        .filter(c => c !== null);

    } catch (erro) {
      console.error('Erro ao listar comunidades:', erro);
      return [];
    }
  }

  listarMembros(idComunidade) {
    try {
      const usuarios = auth.carregarUsuarios();
      const comunidade = this.obterComunidade(idComunidade);

      if (!comunidade) return [];

      return comunidade.membros
        .map(idMembro => {
          const usuario = usuarios[idMembro];
          return {
            id: idMembro,
            nome: usuario?.nome,
            avatar: usuario?.avatar,
            nivel: usuario?.nivel,
            isModerador: comunidade.moderadores.includes(idMembro),
            isCriador: comunidade.criadorId === idMembro,
            online: auth.estaOnline(idMembro)
          };
        })
        .filter(m => m.nome);

    } catch (erro) {
      console.error('Erro ao listar membros:', erro);
      return [];
    }
  }

  criarPostagem(idComunidade, titulo, descricao, imagem) {
    try {
      const comunidade = this.obterComunidade(idComunidade);

      if (!comunidade) {
        return { sucesso: false, erro: 'Comunidade não encontrada' };
      }

      if (!comunidade.membros.includes(this.usuarioAtual.id)) {
        return { sucesso: false, erro: 'Você não é membro' };
      }

      const novaPostagem = {
        id: 'post_' + Date.now(),
        autorId: this.usuarioAtual.id,
        autorNome: this.usuarioAtual.nome,
        autorAvatar: this.usuarioAtual.avatar,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        imagem: imagem || null,
        dataCriacao: new Date().toISOString(),
        likes: 0,
        comentarios: [],
        curtidoPor: []
      };

      comunidade.postagens.unshift(novaPostagem);
      this.salvarComunidades();

      console.log('✅ Postagem criada:', titulo);
      return { sucesso: true, postagem: novaPostagem };

    } catch (erro) {
      console.error('❌ Erro ao criar postagem:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  adicionarComentario(idComunidade, idPostagem, texto) {
    try {
      const comunidade = this.obterComunidade(idComunidade);
      if (!comunidade) return { sucesso: false, erro: 'Comunidade não encontrada' };

      const postagem = comunidade.postagens.find(p => p.id === idPostagem);
      if (!postagem) return { sucesso: false, erro: 'Postagem não encontrada' };

      const comentario = {
        id: 'com_' + Date.now(),
        autorId: this.usuarioAtual.id,
        autorNome: this.usuarioAtual.nome,
        autorAvatar: this.usuarioAtual.avatar,
        texto: texto.trim(),
        dataCriacao: new Date().toISOString()
      };

      postagem.comentarios.push(comentario);
      this.salvarComunidades();

      console.log('✅ Comentário adicionado');
      return { sucesso: true, comentario };

    } catch (erro) {
      console.error('❌ Erro ao adicionar comentário:', erro);
      return { sucesso: false, erro: erro.message };
    }
  }

  curtirPostagem(idComunidade, idPostagem) {
    try {
      const comunidade = this.obterComunidade(idComunidade);
      if (!comunidade) return { sucesso: false };

      const postagem = comunidade.postagens.find(p => p.id === idPostagem);
      if (!postagem) return { sucesso: false };

      if (postagem.curtidoPor.includes(this.usuarioAtual.id)) {
        postagem.curtidoPor = postagem.curtidoPor.filter(id => id !== this.usuarioAtual.id);
        postagem.likes--;
      } else {
        postagem.curtidoPor.push(this.usuarioAtual.id);
        postagem.likes++;
      }

      this.salvarComunidades();
      return { sucesso: true, likes: postagem.likes };

    } catch (erro) {
      console.error('❌ Erro ao curtir:', erro);
      return { sucesso: false };
    }
  }

  carregarComunidades() {
    try {
      const dados = localStorage.getItem('comunidades_dados');
      return dados ? JSON.parse(dados) : [];
    } catch (erro) {
      console.error('Erro ao carregar comunidades:', erro);
      return [];
    }
  }

  salvarComunidades() {
    localStorage.setItem('comunidades_dados', JSON.stringify(this.comunidades));
    console.log('💾 Comunidades salvas');
  }

  gerarLogoUrl(nome) {
    const letras = nome.split(' ').map(p => p[0]).join('').toUpperCase().slice(0, 2);
    const cores = ['7a3df5', 'a64eff', 'c699ff', '4800bd'];
    const cor = cores[Math.floor(Math.random() * cores.length)];
    return `https://ui-avatars.com/api/?name=${letras}&background=${cor}&color=fff&bold=true&size=200`;
  }
}

const comunidades = new ComunidadesLocal();

console.log('✅ Sistema carregado! auth e comunidades disponíveis globalmente');
