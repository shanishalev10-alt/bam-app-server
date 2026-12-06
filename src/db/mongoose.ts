import { connect } from "mongoose";

if (process.env['MONGOOSE_API_STRING']) {
    connect(process.env['MONGOOSE_API_STRING'], {});
    console.log('connected')
}