const express = require('express')
const jwt = require('jsonwebtoken')
const { authMiddleware } = require("./middleware")

let USER_ID = 1;
let ORG_ID = 1;
let BOARD_ID = 1;
let ISSUE_ID = 1;

const USERS = []
const ORGANIZATIONS = [{
    id: 1,
    title: "something",
    description: "something descriptive",
    admin: 1,
    members: [2]
}]
const BOARDS = [{
    id: 1,
    title: "bord title",
    organizationId: 1
}]

const ISSUES = [{
    id: 1,
    title: "issue 1",
    boardId: 1,
    state: "open"
}]

const app = express()
app.use(express.json())

//CREATE
app.post("/signup", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    const userExsist = USERS.find(user => user.username === username);
    if (userExsist) {
        return res.status(401).json({
            message: "user alreday exsist"
        })
    }
    USERS.push({
        id: USER_ID++,
        username,
        password
    })
    res.status(201).json({
        message: "user created successfully"
    })

})
app.post("/signin", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    const userExsist = USERS.find(user => user.username === username && user.password === password);
    if (!userExsist) {
        return res.status(403).json({
            message: "incorrect credentials"
        })
    }
    const token = jwt.sign({
        userId: userExsist.id
    }, "sugataSecretKey")

    res.json({
        token
    })
})
app.post("/organization", authMiddleware, (req, res) => {
    const user = req.userId;
    ORGANIZATIONS.push({
        id: ORG_ID++,
        title: req.body.title,
        description: req.body.description,
        admin: user,
        members: []
    })
    res.status(200).json({
        message: "org created",
        id: ORG_ID - 1,
    })

})
app.post("/add-member-org", authMiddleware, (req, res) => {
    const userId = req.userId;
    const orgId = req.body.orgId;
    const memberId = req.body.memberId;

    const org = ORGANIZATIONS.find(o => o.id === orgId);

    if (!org || org.admin !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin"
        })
    }
    const member = USERS.find(user => user.id === memberId);

    if (!member) {
        return res.status(404).json({
            message: "member not found"
        })
    }

    if (org.members.includes(memberId)) {
        return res.status(400).json({
            message: "member already exists in organization"
        })
    }

    org.members.push(memberId);
    res.status(200).json({
        message: "member added successfully"
    })



})
app.post("/board", (req, res) => {

})
app.post("/issue", (req, res) => {

})

//GET ENDPOINTS
app.get("/organizations", authMiddleware, (req, res) => {
    const userId = req.userId;
    const orgId = parseInt(req.query.orgId);

    const org = ORGANIZATIONS.find(o => o.id === orgId);

    console.log("userId:", userId, "orgId:", orgId, "org:", org, "org.admin:", org?.admin);

    if (!org || org.admin !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin",
            debug: { userId, orgId, orgFound: !!org, isAdmin: org?.admin === userId }
        })
    }
    res.status(200).json({
        organization: {
            ...org,
            members: org.members.map(memberId => {
                const user = USERS.find(u => u.id === memberId);
                return {
                    id: user.id,
                    username: user.username
                }
            })
        }
    })

})

app.get("/boards", (req, res) => {

})
app.get("/issues", (req, res) => {

})
app.get("/members", (req, res) => {

})

// CHANGE / UPDATE
app.put("/issues", (req, res) => {

})

//DELETE
app.delete("/members", authMiddleware, (req, res) => {
    const userId = req.userId;
    const orgId = req.body.orgId;
    const memberId = req.body.memberId;

    const org = ORGANIZATIONS.find(o => o.id === orgId);

    if (!org || org.admin !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin"
        })
    }
    const member = USERS.find(u => u.id === memberId);

    if (!member) {
        return res.status(404).json({
            message: "member not found"
        })
    }

    org.members = org.members.filter(m => m !== memberId);
    res.status(200).json({
        message: "member removed successfully"
    })

})

app.listen(3000);