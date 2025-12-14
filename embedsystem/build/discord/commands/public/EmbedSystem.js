import { createCommand, createResponder, ResponderType } from "#base";
import { createModalFields, modalFieldsToRecord } from "@magicyan/discord";
import { ApplicationCommandType } from "discord.js";
import { db } from "#database";
// Função para construir a embed a partir do rascunho
function buildEmbed(draft) {
    return {
        title: draft.title,
        description: draft.description,
        url: draft.url,
        author: draft.author?.name
            ? { name: draft.author.name, url: draft.author.url }
            : undefined,
        thumbnail: draft.thumbnail ? { url: draft.thumbnail } : undefined,
        image: draft.image ? { url: draft.image } : undefined,
        color: draft.color ?? 0x5865f2,
    };
}
// Comando principal para iniciar a criação da embed
createCommand({
    name: "embed",
    description: "Criar uma embed personalizada",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        await db.members.set(`${interaction.user.id}.embedDraft`, {});
        return interaction.reply({
            embeds: [
                {
                    title: "🛠 Criador de Embed",
                    description: "Use os botões abaixo para editar sua embed.",
                    color: 0x5865f2,
                },
            ],
            components: [
                {
                    type: 1,
                    components: [
                        { type: 2, label: "Título", custom_id: "embed_title", style: 1 },
                        { type: 2, label: "Descrição", custom_id: "embed_description", style: 1 },
                        { type: 2, label: "Cor", custom_id: "embed_color", style: 1 },
                    ],
                },
                {
                    type: 1,
                    components: [
                        { type: 2, label: "Autor URL", custom_id: "embed_author", style: 1 },
                        { type: 2, label: "Thumbnail", custom_id: "embed_thumbnail", style: 1 },
                        { type: 2, label: "Imagem", custom_id: "embed_image", style: 1 },
                    ],
                },
                {
                    type: 1,
                    components: [
                        { type: 2, label: "Cancelar", custom_id: "embed_cancel", style: 4 },
                        { type: 2, label: "Finalizar", custom_id: "embed_finish", style: 3 },
                    ],
                },
            ],
        });
    },
});
// Responder para editar o título
createResponder({
    customId: "embed_title",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_title",
            title: "Editar Título",
            components: createModalFields({
                title: {
                    label: "Título da Embed",
                    required: true,
                },
                url: {
                    label: "URL do Título (opcional)",
                    required: false,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_title",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const data = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.title = data.title;
        draft.url = data.url || undefined;
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        // Verifica se a mensagem existe antes de editar
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Título atualizado!",
        });
    },
});
// Responder para editar a descrição
createResponder({
    customId: "embed_description",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_description",
            title: "Editar Descrição",
            components: createModalFields({
                description: {
                    label: "Descrição da Embed",
                    required: true,
                    style: 2,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_description",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const data = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.description = data.description;
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Descrição atualizada!",
        });
    },
});
// Responder para editar a cor
createResponder({
    customId: "embed_color",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_color",
            title: "Cor da Embed",
            components: createModalFields({
                color: {
                    label: "Cor em HEX (ex: #ff0000)",
                    required: true,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_color",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const { color } = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.color = parseInt(color.replace("#", ""), 16);
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Cor atualizada!",
        });
    },
});
// Responder para editar o autor
createResponder({
    customId: "embed_author",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_author",
            title: "Editar Autor",
            components: createModalFields({
                name: {
                    label: "Nome do Autor",
                    required: true,
                },
                url: {
                    label: "URL do Autor (opcional)",
                    required: false,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_author",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const data = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.author = { name: data.name, url: data.url || undefined };
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Autor atualizado!",
        });
    },
});
// Responder para editar o thumbnail
createResponder({
    customId: "embed_thumbnail",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_thumbnail",
            title: "Editar Thumbnail",
            components: createModalFields({
                thumbnail: {
                    label: "URL da Thumbnail",
                    required: true,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_thumbnail",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const data = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.thumbnail = data.thumbnail;
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Thumbnail atualizada!",
        });
    },
});
// Responder para editar a imagem
createResponder({
    customId: "embed_image",
    types: [ResponderType.Button],
    async run(interaction) {
        await interaction.showModal({
            customId: "modal_embed_image",
            title: "Editar Imagem",
            components: createModalFields({
                image: {
                    label: "URL da Imagem",
                    required: true,
                },
            }),
        });
    },
});
createResponder({
    customId: "modal_embed_image",
    types: [ResponderType.ModalComponent],
    async run(interaction) {
        const data = modalFieldsToRecord(interaction.fields);
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição. Use /embed novamente.",
            });
        }
        draft.image = data.image;
        await db.members.set(`${interaction.user.id}.embedDraft`, draft);
        if (interaction.message) {
            await interaction.message.edit({
                embeds: [buildEmbed(draft)],
            });
        }
        return interaction.reply({
            ephemeral: true,
            content: "✅ Imagem atualizada!",
        });
    },
});
// Responder para cancelar a criação da embed
createResponder({
    customId: "embed_cancel",
    types: [ResponderType.Button],
    async run(interaction) {
        await db.members.delete(`${interaction.user.id}.embedDraft`);
        await interaction.update({
            content: "❌ Criação da embed cancelada.",
            embeds: [],
            components: [],
        });
    },
});
// Responder para finalizar a criação da embed
createResponder({
    customId: "embed_finish",
    types: [ResponderType.Button],
    async run(interaction) {
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return await interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição.",
            });
        }
        // Mostra o seletor de canal
        return await interaction.update({
            content: "📤 Selecione o canal onde deseja enviar a embed:",
            embeds: [buildEmbed(draft)],
            components: [
                {
                    type: 1,
                    components: [
                        {
                            type: 8, // Channel Select
                            custom_id: "embed_select_channel",
                            placeholder: "Escolha um canal...",
                            channel_types: [0], // 0 = Text Channel
                        },
                    ],
                },
                {
                    type: 1,
                    components: [
                        { type: 2, label: "Cancelar", custom_id: "embed_cancel", style: 4 },
                    ],
                },
            ],
        });
    },
});
// Responder para enviar a embed no canal selecionado
createResponder({
    customId: "embed_select_channel",
    types: [ResponderType.ChannelSelect],
    async run(interaction) {
        const draft = await db.members.get(`${interaction.user.id}.embedDraft`);
        if (!draft) {
            return await interaction.reply({
                ephemeral: true,
                content: "❌ Nenhuma embed em edição.",
            });
        }
        const channelId = interaction.values[0];
        const channel = interaction.guild?.channels.cache.get(channelId);
        if (!channel || !channel.isTextBased()) {
            return await interaction.reply({
                ephemeral: true,
                content: "❌ Canal inválido ou não é um canal de texto.",
            });
        }
        try {
            // Envia a embed no canal selecionado
            await channel.send({
                embeds: [buildEmbed(draft)],
            });
            // Limpa o rascunho
            await db.members.delete(`${interaction.user.id}.embedDraft`);
            // Confirma o envio
            return await interaction.update({
                content: `✅ Embed enviada com sucesso em ${channel}!`,
                embeds: [],
                components: [],
            });
        }
        catch (error) {
            return await interaction.reply({
                ephemeral: true,
                content: "❌ Erro ao enviar a embed. Verifique se tenho permissão para enviar mensagens no canal.",
            });
        }
    },
});
