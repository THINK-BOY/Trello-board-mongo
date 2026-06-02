const express = require('express')
const jwt = require('jsonwebtoken')
const { authMiddleware } = require("./middleware")
const { userModel, organizationModel } = require("./model")


let USER_ID = 1;
let ORG_ID = 1;
let BOARD_ID = 1;
let ISSUE_ID = 1;

const USERS = []
const ORGANIZATIONS = []
const BOARDS = []
const ISSUES = []

const app = express()
app.use(express.json())

//CREATE
app.post("/signup", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;


    const userExsist = await userModel.findOne({
        username: username,
    })
    if (userExsist) {
        return res.status(401).json({
            message: "user alreday exsist"
        })
    }
    const newUser = userModel.create({
        username: username,
        password: password
    })
    res.status(201).json({
        id: newUser._id,
        message: "user created successfully"
    })

})
app.post("/signin", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    const userExsist = await userModel.findOne({
        username: username,
        password: password
    })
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
app.post("/organization", authMiddleware, async (req, res) => {
    const user = req.userId;

    const newOrganization = await organizationModel.create({
        title: req.body.title,
        description: req.body.description,
        admin: user,
        members: []
    })

    res.status(200).json({
        message: "org created",
        id: newOrganization._id,
    })

})
app.post("/add-member-org", authMiddleware, async (req, res) => {
    const userId = req.userId;
    const orgId = req.body.orgId;
    const membername = req.body.memberUserName;

    const organization = await organizationModel.findOne({
        _id: orgId,
    })

    if (!organization || organization.admin.toString() !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin"
        })
    }

    const memberUser = await userModel.findOne({
        username: membername,
    })
    if (!memberUser) {
        return res.status(404).json({
            message: "no user exists with that username"
        })
    }
    if (organization.members.includes(memberUser._id)) {
        return res.status(400).json({
            message: "member already exists in organization"
        })
    }

    await organizationModel.updateOne({
        _id: orgId
    }, {
        $push: {
            members: memberUser._id
        }
    })

    res.status(200).json({
        message: "member added successfully"
    })



})
app.post("/board", (req, res) => {

})
app.post("/issue", (req, res) => {

})

//GET ENDPOINTS
app.get("/organizations", authMiddleware, async(req, res) => {
    const userId = req.userId;
    const orgId = req.query.orgId;

    const organization = await organizationModel.findOne({
        _id: orgId,
    })

    console.log("userId:", userId, "orgId:", orgId, "org:", organization, "org.admin:", organization?.admin);

    if (!organization || organization.admin.toString() !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin",
            debug: { userId, orgId, orgFound: !!organization, isAdmin: organization?.admin.toString() === userId }
        })
    }
    const memebers = await userModel.find({
        _id: organization.members
    })
    res.status(200).json({
        organization: {
            title: organization.title,
            description: organization.description,
            members: memebers.map(member => ({
                username: member.username,
                id: member._id
            }))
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
app.delete("/members", authMiddleware, async (req, res) => {
    const userId = req.userId;
    const orgId = req.body.orgId;
    const membername = req.body.memberUserName;

    const organization = await organizationModel.findOne({
        _id: orgId, 

    })

    if (!organization || organization.admin.toString() !== userId) {
        return res.status(403).json({
            message: "either org doeq not exsist or you are not admin"
        })
    }
    const member =await userModel.findOne({
        username: membername,
    })  

    if (!member) {
        return res.status(404).json({
            message: "member not found"
        })
    }

    await organizationModel.updateOne({
        _id: orgId
    }, {
        $pullAll: {
            members: [member._id]
        }
    })
    res.status(200).json({
        message: "member removed successfully"
    })

})

app.listen(3000);