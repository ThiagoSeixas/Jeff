ESTRUTURA DOS ARQUIVOS DE DADOS

activities.json
- Lista original e catálogo de etapas da construção.
- Cada etapa possui: id, name, unit e emoji.
- Atualização: adicione, remova ou edite registros mantendo o campo id único.

demo-list.json
- Lista inicial exibida pelo aplicativo.
- Cada registro usa activityId para apontar a uma etapa de activities.json.
- Atualização: troque os activityId e ajuste quantity/unit.

safety-equipment.json
- Cadastro dos equipamentos de segurança.
- Cada equipamento possui: id e name.
- Atualização: adicione equipamentos mantendo o campo id único.

safety-mappings.json
- Relaciona o ID da atividade aos IDs dos equipamentos.
- Para adicionar relação: inclua os SAFE-* dentro da chave ACT-*.
- A chave default é usada quando uma atividade não possui mapeamento específico.

Os arquivos são JSON salvo com extensão .json, portanto podem ser atualizados simplesmente substituindo o arquivo correspondente.
