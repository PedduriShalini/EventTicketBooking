const User = require("../models/User");

const bcrypt = require("bcryptjs");



const registerUser = async (req, res) => {

try {

const { name, email, password } = req.body;



if (!name) {

return res.status(400).json({

message: "Name is required"

});

}



if (!email) {

return res.status(400).json({

message: "Email is required"

});

}



if (!password) {

return res.status(400).json({

message: "Password is required"

});

}



const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;



if (!emailPattern.test(email)) {

return res.status(400).json({

message: "Invalid email address"

});

}



// Validate password length

if (password.length < 6) {

return res.status(400).json({

message: "Password must be at least 6 characters"

});

}



const existingUser = await User.findOne({ email });



if (existingUser) {

return res.status(409).json({

message: "User already exists"

});

}



const hashedPassword = await bcrypt.hash(password, 10);



const user = new User({

name,

email,

password: hashedPassword

});



await user.save();



return res.status(201).json({

message: "User registered successfully"

});



} catch (error) {

if (error.code === 11000) {

return res.status(409).json({

message: "User already exists"

});

}



return res.status(500).json({

message: "Internal server error"

});

}

};



module.exports = { registerUser };