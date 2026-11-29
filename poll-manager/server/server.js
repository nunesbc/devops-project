require('dotenv').config();
const express = require("express");
const cors = require("cors")
const bodyParser = require('body-parser');
const PORT = process.env.PORT || 3000
const app = express();
const {
    getPolls, 
    getPollById, 
    getOptionsByPollId, 
    createPoll,
    createOption,
    updateOptionScore,
    deletePoll,
    deleteOption,
    getOptionById,
} = require("./crud");

app.use(express.urlencoded({ extended: true}));
app.use(bodyParser.json());

app.use(cors({
    origin: '*'  // dev only
}));

app.get("/polls", async (req, res) => {
    try {
        const polls = await getPolls(req.query.page);
        res.json(polls);
    } catch (error) {
        console.error("Erro ao buscar enquetes:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.get("/polls/:id", async (req, res) => {
    try {
        const poll = await getPollById(req.params.id);
        res.json(poll);
    } catch (error) {
        console.error("Erro ao buscar enquete:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.post("/polls", async (req, res) => {
    try{
        const object = {title: req.body.title, start: req.body.start, end: req.body.end}
        const newPoll = await createPoll(object);
        res.send({id: newPoll});
    } catch (error) {
        console.error("Erro ao criar enquete:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.post("/polls/:id", async (req, res) => {
    try {
        await deletePoll(req.params.id);
        res.status(200).json({ message: "Enquete excluída com sucesso" });
    } catch (error) {
        console.error("Erro ao excluir enquete:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.get("/option/:id", async (req, res) => {
    try {
        const option = await getOptionById(req.params.id);
        res.json(option);
    } catch (error) {
        console.error("Erro ao buscar opção:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.get("/options/:id", async (req, res) => {
    try {
        const result = await getOptionsByPollId(req.params.id);
        res.json(result);
    } catch (error) {
        console.error("Erro ao buscar opções:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.post("/options", async (req, res) => {
    let object = {label: req.body.label, score: 0, pollid: req.body.pollId};
    try {
        await createOption(object);
        res.status(201).json({ message: "Opção criada com sucesso" });
    } catch (error) {
        console.error("Erro ao criar opção:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.put("/options/:id", async (req, res) => {
    try {
        const poll = await getPollById(req.body.pollId);
        const result = await updateOptionScore(req.params.id, poll);
        res.json(result);
    } catch (error) {
        console.error("Erro ao atualizar opção:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.post("/options/:id", async (req, res) => {
    try {
        await deleteOption(req.params.id);
        res.status(200).json({ message: "Opção excluída com sucesso" });
    } catch (error) {
        console.error("Erro ao excluir opção:", error);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

app.listen(PORT, '0.0.0.0', () => console.log("Server started!"))
