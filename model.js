const mongoose = require('mongoose');
mongoose.connect("mongodb+srv://<username>:<password>@cluster0.wadk0xx.mongodb.net/trello");

const userSchema=mongoose.Schema({
    username: String,
    password:String
})

const organizationSchema=mongoose.Schema({
    title: String,
    description: String,
    admin: mongoose.Types.ObjectId,
    members: [mongoose.Types.ObjectId],
})


const userModel=mongoose.model("users", userSchema);
const organizationModel=mongoose.model("organizations", organizationSchema);

module.exports={
    userModel, organizationModel
}