import React, { useState, useEffect, useCallback } from 'react';
import {
    Card, CardBody, Col, Container, FormGroup, Offcanvas,
    OffcanvasHeader, Spinner, Button,
    OffcanvasBody, Form, Input, Label, Modal, ModalBody, Row, UncontrolledDropdown, FormFeedback
} from 'reactstrap';
import { ToastContainer, toast } from 'react-toastify';
import * as Yup from "yup";
import { api, url } from "../../helpers/api";
import SimpleBar from "simplebar-react";
import { useMediaQuery } from 'react-responsive';
import { HiOutlineCheck } from "react-icons/hi2";
import { IoCloseOutline } from "react-icons/io5";
import { HiOutlinePencilAlt, HiOutlineTrash } from "react-icons/hi";
import { ToastMessage } from "../../Components/Hooks/Function";
import { getLoggedinUser, getSettingsDetails } from "../../helpers/api_helper";

import { Formik, Field, ErrorMessage, useFormik } from 'formik';


const Setting = () => {
    document.title = "Mail Setting";
    const userDetails = getLoggedinUser()?.user;
    const isDesktop = useMediaQuery({ minWidth: 768 });
    const placement = isDesktop ? 'end' : 'start';
    const [isEdit, setIsEdit] = useState(false);
    const [loading, setLoading] = useState(false);
    const [settingList, setSettingList] = useState([]);
    // const [searchList, setSearchList] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowPerPage, setRowPerPage] = useState(50);
    const [decryptedValue, setDecryptedValue] = useState([]);
    const [submit, setSubmit] = useState(false);
    const [Index, setIndex] = useState(null);

    const [open, setOpen] = useState(false);
    const toggleDrawer = () => {
        setOpen(!open);
    };

    const handleEditClick = useCallback((arg) => {
        setIndex("");
        viewSetting(arg?.id);
        setIsEdit(true);
    }, []);


    // const keywordSearch = async (e) => {
    //     let inputVal = e;
    //     if (inputVal !== "") {
    //         const filteredResults = searchList?.data?.filter(item =>
    //             item.text?.toLowerCase().includes(inputVal.toLowerCase()) ||
    //             item.value?.toLowerCase().includes(inputVal.toLowerCase())
    //         );
    //         setSettingList({
    //             ...settingList,
    //             data: filteredResults
    //         });
    //     } else {
    //         setSettingList(searchList);
    //     }
    // };

    // const handlePrevPage = () => {
    //     setCurrentPage(currentPage - 1);
    //     getSettingPage(currentPage - 1, rowPerPage);
    // };

    // const handleNextPage = () => {
    //     setCurrentPage(currentPage + 1);
    //     getSettingPage(currentPage + 1, rowPerPage);
    // };


    const showPasswordValidation = useFormik({
        // enableReinitialize : use this flag when initial values needs to be changed
        enableReinitialize: true,
        initialValues: {
            password: '',
        },
        validationSchema: Yup.object({
            password: Yup.string().required("Please Enter Your Password")
        }),
        onSubmit: async (values) => {
            try {
                await MailShowDecrypt(values);

            } catch (err) {
                console.error(err.message);
            }
        }
    });


    const MailShowDecrypt = async (values) => {
        api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
        api.defaults.headers.common['Content-Type'] = 'application/json';
        try {
            const response = await api.post(`MailShowDecrypt/${settingList?.data?.[Index]?.id}`, {
                ...values,
                email: userDetails.email
            });
            if (response.data.status === true) {

                const newdecryptedValue = [...decryptedValue];
                newdecryptedValue[Index] = response.data.data;
                setDecryptedValue(newdecryptedValue);

            } else {
                ToastMessage("error", "Incorrect password");
            }

        } catch (err) {
            console.error(err.message);
            ToastMessage("error", err.message);
        }
    }


    const getSetting = async () => {
        setLoading(true);
        api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
        api.defaults.headers.common['Content-Type'] = 'application/json'
        try {
            const response = await api.get(`mailSetting?page=${currentPage}&perPage=${rowPerPage}`, {});
            if (response.data.status === true) {
                setSettingList(response.data?.data);
                //  setSearchList(response.data?.data);
            } else {
                setSettingList([]);
                /// setSearchList([]);
                ToastMessage("error", response.data?.message);
            }
            setLoading(false);

        } catch (err) {
            console.error(err.message);
        }

    };

    // const getSettingPage = async (currentPage, rowPerPage) => {
    //     api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
    //     api.defaults.headers.common['Content-Type'] = 'application/json'
    //     try {

    //         const response = await api.get(`mailSetting?page=${currentPage}&perPage=${rowPerPage}`, {});
    //         if (response.data.status === true) {
    //             setSettingList(response.data?.data);
    //             setSearchList(response.data?.data);

    //         } else {
    //             setSettingList([]);
    //             setSearchList([]);
    //             ToastMessage("error", response.data?.message);
    //         }

    //     } catch (err) {
    //         console.error(err.message);
    //     }
    // };


    const viewSetting = async (id) => {
        api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
        api.defaults.headers.common['Content-Type'] = 'application/json'
        try {
            const response = await api.get('mailSetting/' + id, {});
            if (response.data.status === true) {
                validation.setValues(response.data?.data);
            }
            setOpen(true);
        } catch (err) {
            console.error(err.message);
        }
    };


    const addSettings = async (values) => {
        api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
        api.defaults.headers.common['Content-Type'] = 'application/json'
        try {
            const response = await api.post('mailSetting', values);
            if (response.data.status === true) {
                getSetting();
                mailValidation.resetForm();
                setIsEdit(false);
                setOpen(false);
                ToastMessage("success", response.data?.message);
            } else {
                ToastMessage("error", response.data?.message);
            }
        } catch (err) {
            console.error(err.message);
        }
    };


    const editSettings = async (values, id) => {
        api.defaults.headers.common["Authorization"] = "Bearer " + localStorage.getItem("token");
        api.defaults.headers.post['Content-Type'] = 'multipart/form-data';
        try {
            const formData = new FormData();
            formData.append('_method', "PUT");
            formData.append('text', values.text);
            formData.append('value', values.value);
            const response = await api.post('mailSetting/' + id, formData);
            if (response.data.status === true) {
                getSetting();
                validation.resetForm();
                setIsEdit(false);
                setOpen(false);
                ToastMessage("success", response.data?.message);
            } else {
                ToastMessage("error", response.data?.message);
            }
        } catch (err) {
            console.error(err.message);
        }
    };

    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            text: '',
            value: '',
        },
        validationSchema: Yup.object({
            text: Yup.string().required("Please Enter"),
            value: Yup.string().notRequired(),
        }),
        onSubmit: (values) => {
            if (isEdit) {
                editSettings(values, validation.values?.id);
            }
        },
    });

    const mailValidation = useFormik({

        enableReinitialize: true,
        initialValues: {
            mail_mailer: '',
            mail_host: '',
            mail_port: '',
            mail_encryption: '',
            mail_username: '',
            mail_password: '',
        },
        validationSchema: Yup.object({
            mail_mailer: Yup.string().required('Mail mailer is required'),
            mail_host: Yup.string().required('Host is required'),
            mail_port: Yup.number().required('Port is required').positive('Port must be positive'),
            mail_encryption: Yup.string(),
            mail_username: Yup.string().required('Username is required'),
            mail_password: Yup.string().required('Password is required'),
        }),
        onSubmit: (values) => {
            addSettings(values);
        },
    });


    const handleAddClick = () => {
        setSubmit(false);
        mailValidation.resetForm();
        mailValidation.setValues({});
        setIsEdit(false);
        toggleDrawer();
    };

    useEffect(() => {
        getSetting();
    }, []);

    useEffect(() => {
        setDecryptedValue(settingList?.data?.map(() => ""))
    }, [settingList]);

    return (
        <React.Fragment>
            <ToastContainer closeButton={false} />
            <div className="page-content">
                <Container fluid>
                    <Row>
                        <Col xs={12}>
                            <div className="mb-2  page-title-box borderColor d-sm-flex align-items-center justify-content-between">
                                <h4 className="mb-0 primary fw-bold px-3 px-md-0">Mail Settings</h4>
                            </div>
                        </Col>
                    </Row>

                    <Row>
                        <Col xs={12} className='d-block d-md-flex justify-content-between align-items-center'>
                            <div className='d-flex align-items-center  justify-content-between justify-content-md-end gap-2'>
                                {(settingList?.data?.length === 0) && <Button type="button" color="primary" outline className="py-1" onClick={() => { handleAddClick(); }} >  ADD  </Button>}

                            </div>
                        </Col>
                    </Row>


                    <Row className="row  gy-1 mb-1  mt-1  px-2 "  >
                        <Col lg={12} className='table px-1  mb-0 '  >
                            <Card className="mb-0 d-none d-md-flex mt-1 px-1 table-light border-0  rounded-0">
                                <CardBody className="px-1 py-0 px-md-2 py-md-0 border-0">
                                    <div className="row align-items-center px-0 py-2 d-none d-md-flex">
                                        <div className="col-7 col-md-4 px-2"  >
                                            <h5 className="fs-15 mb-0"> Name</h5>
                                        </div>
                                        <div className="d-flex   col-6 col-md-7 mt-0 align-items-center  justify-content-end  justify-content-md-start">
                                            <h5 className="fs-15 mb-0">Value</h5>
                                        </div>

                                        <div className="mb-1 col-12 col-md-1 d-flex gap-2 align-items-center justify-content-end ">
                                            <h5 className="fs-15 mb-0">  Actions</h5>
                                        </div>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                    <Row className="row gy-1 mb-1" id="setting-list">
                        {loading ?
                            <div className='text-center'>
                                <Spinner color="primary" className="m-5" style={{ width: 70, height: 70 }}>
                                    Loading...
                                </Spinner>
                            </div>
                            :
                            settingList?.data?.length !== 0 ?

                                (settingList?.data)?.map((item, index) => (
                                    <Col lg={12} key={index} className='mt-0' >
                                        <Card className="mb-0 mt-0 border-0 border-bottom rounded-0 py-1">
                                            <CardBody className="px-2 py-0">
                                                <div className="d-flex align-items-center row">
                                                    <div className="col-6 col-md-4 align-items-center  ">
                                                        <p className="mb-0 ">  {item.text}</p>
                                                    </div>
                                                    <div className=" col-6 col-md-1 d-flex  d-md-none  gap-0 align-items-center justify-content-end ">
                                                        <button type="button" className="btn  btn-sm btn-icon "
                                                            onClick={(e) => { handleEditClick(item); }}>
                                                            <HiOutlinePencilAlt className="fs-18 primary" />
                                                        </button>
                                                    </div>
                                                    <div className="col-12 col-md-7 align-items-center  ">
                                                        <p className="mb-0 ">
                                                            {item?.name === "mail_username" || item?.name === "mail_password" ?
                                                                <span className="mb-0">
                                                                    {index === Index && decryptedValue?.[index] ?
                                                                        decryptedValue?.[index] + " " :
                                                                        (item?.value?.substring(0, 0) + 'x'.repeat(Math.max(item?.value?.length - 5, 0)))?.substring(0, 20)
                                                                        + " "}

                                                                    <span className='cursor text-muted' key={item.id} onClick={() => {
                                                                        setDecryptedValue(settingList?.data?.map(() => ""))
                                                                        setSubmit(false); setIndex(Index !== index ? index : !index)
                                                                    }}>
                                                                        {decryptedValue?.[index] ?
                                                                            <i className="ri-eye-fill align-middle"></i> :
                                                                            <i className="ri-eye-off-fill align-middle"></i>}
                                                                    </span>
                                                                </span>

                                                                : item?.value}</p>

                                                        {(item?.name === "mail_username" || item?.name === "mail_password") && index === Index && !decryptedValue?.[index] &&
                                                            <Form className="d-flex gap-2 col-12 col-md-4"
                                                                //   style={{ width: "300px"}} 
                                                                onSubmit={(e) => {
                                                                    e.preventDefault();
                                                                    showPasswordValidation.handleSubmit();
                                                                    return false;
                                                                }}>

                                                                <Input type="password" className="form-control px-2 py-1" name='password'
                                                                    onChange={showPasswordValidation.handleChange}
                                                                    onBlur={showPasswordValidation.handleBlur}
                                                                    placeholder="Enter password"
                                                                    invalid={submit && showPasswordValidation.errors.password ? true : false}
                                                                />

                                                                <button type="submit" className="btn btn-primary d-flex py-1" onClick={() => { setSubmit(true); }}>
                                                                    {showPasswordValidation.isSubmitting ? <Spinner size="sm" className='me-2'> Loading... </Spinner> : null} {"Show"}
                                                                </button>
                                                            </Form>
                                                        }
                                                    </div>

                                                    <div className=" col-12 col-md-1 d-none  d-md-flex  gap-0 align-items-center justify-content-end ">
                                                        <button type="button" className="btn  btn-sm btn-icon "
                                                            onClick={(e) => { handleEditClick(item); }}>
                                                            <HiOutlinePencilAlt className="fs-18 primary" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </CardBody>
                                        </Card>
                                    </Col>
                                ))
                                :
                                <div className="noresult" >
                                    <div className="text-center">
                                        <h6 className="mt-2">Sorry! No Result Found</h6>
                                        {/* <p className="text-muted mb-0">We've searched more than 150+ Orders We did not find any
        orders for you search.</p> */}
                                    </div>
                                </div>
                        }
                    </Row>




                    {/* <div className=" d-flex justify-content-end  pagination-wrap hstack gap-2">



                        <div className="col-sm-6 d-flex gap-2 justify-content-end">
                            <select className="pagination-prev disabled  h-100 px-1 py-2" type="select" name="perPage" id="perPage"
                                onChange={(e) => {
                                    setRowPerPage(e.target.value);
                                    getSettingPage(1, e.target.value);
                                }}
                                value={rowPerPage}
                            >

                                <option value={50}>50</option>
                                <option value={100}>100</option>
                                <option value={settingList?.total}>All</option>

                            </select>

                            <Pagination
                                activePage={currentPage}
                                itemsCountPerPage={50}
                                totalItemsCount={settingList?.total || 0}
                                pageRangeDisplayed={10}
                                onChange={handleClick}
                                itemClass="page-item"
                                linkClass="page-link"
                            />
                        </div>
                    </div> */}

                    <Offcanvas isOpen={open} toggle={function noRefCheck() { }} direction={placement} className={`offcanvas-${placement} border-0 offcanvas-600`}>
                        <OffcanvasHeader className="d-flex align-items-center bg-light px-3 py-2" toggle={function noRefCheck() { }}   >
                            <span className="d-flex justify-content-between" >
                                <span className="m-0 me-2">{!isEdit ? "Add Mail Settings" : "Update Mail Settings"}</span>
                                <span className="fs-18 px-1" >
                                    <HiOutlineCheck className='cursor' onClick={() => { validation.handleSubmit(); }} />
                                    <span className="fs-18 cursor" onClick={() => { toggleDrawer() }}>   <IoCloseOutline /> </span>
                                </span>
                            </span>
                        </OffcanvasHeader>
                        <OffcanvasBody className="p-0">
                            <SimpleBar className="h-100">
                                <div className="p-4">

                                    {isEdit ?
                                        <Form onSubmit={(e) => {
                                            e.preventDefault();
                                            validation.handleSubmit();
                                            return false;
                                        }}>
                                            <Row>
                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="text" className="form-label">Name</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="text" name='text'
                                                            placeholder='Enter name'
                                                            onChange={validation.handleChange}
                                                            onBlur={validation.handleBlur}
                                                            value={validation.values.text || ""}
                                                            invalid={
                                                                validation.touched.text && validation.errors.text ? true : false
                                                            }
                                                        />
                                                    </div>
                                                </Col>


                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="value" className="form-label">Value</Label>
                                                        <Input type={(validation.values?.name === "mail_username" || validation.values?.name === "mail_password") ? "password" : "text"} className="form-control px-2 py-1" id="settingName" name='value'
                                                            placeholder='Enter value'
                                                            onChange={validation.handleChange}
                                                            onBlur={validation.handleBlur}
                                                            value={validation.values.value || ""}
                                                            invalid={validation.touched.value && validation.errors.value ? true : false}
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={12}>
                                                    <div className="hstack gap-2 justify-content-end">
                                                        <button type="submit" className="btn btn-primary"  >{"Save"}</button>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Form>
                                        :

                                        <Form onSubmit={(e) => {
                                            e.preventDefault();
                                            mailValidation.handleSubmit();
                                            return false;
                                        }}>
                                            <Row>
                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_mailer" className="form-label">Mail Mailer</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="mail_mailer" name='mail_mailer'
                                                            placeholder='Enter mail mailer'
                                                            onChange={mailValidation.handleChange}
                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_mailer || ""}
                                                            invalid={mailValidation.touched.mail_mailer && mailValidation.errors.mail_mailer ? true : false}
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_host" className="form-label">Mail Host</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="mail_host" name='mail_host'
                                                            placeholder='Enter mail host'
                                                            onChange={mailValidation.handleChange}
                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_host || ""}
                                                            invalid={mailValidation.touched.mail_host && mailValidation.errors.mail_host ? true : false}
                                                        />
                                                    </div>
                                                </Col>


                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_port" className="form-label">Mail Port</Label>
                                                        <Input type="number" className="form-control px-2 py-1" id="mail_port" name='mail_port'
                                                            placeholder='Enter mail port'
                                                            onChange={(e) => {
                                                                let inputValue = e.target.value;
                                                                if (inputValue.length > 6) {
                                                                    inputValue = inputValue.slice(0, 6);
                                                                }
                                                                mailValidation.handleChange({
                                                                    target: {
                                                                        name: 'mail_port',
                                                                        value: inputValue,
                                                                    },
                                                                });
                                                            }}

                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_port || ""}
                                                            invalid={
                                                                mailValidation.touched.mail_port && mailValidation.errors.mail_port ? true : false
                                                            }
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_encryption" className="form-label">Mail Encryption</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="mail_encryption" name='mail_encryption'
                                                            placeholder='Enter mail encryption'
                                                            onChange={mailValidation.handleChange}
                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_encryption || ""}
                                                            invalid={
                                                                mailValidation.touched.mail_encryption && mailValidation.errors.mail_encryption ? true : false
                                                            }
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_username" className="form-label">Mail Username</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="mail_username" name='mail_username'
                                                            placeholder='Enter mail username'
                                                            onChange={mailValidation.handleChange}
                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_username || ""}
                                                            invalid={
                                                                mailValidation.touched.mail_username && mailValidation.errors.mail_username ? true : false
                                                            }
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={6}>
                                                    <div className="mb-3">
                                                        <Label htmlFor="mail_password" className="form-label">Mail Password</Label>
                                                        <Input type="text" className="form-control px-2 py-1" id="mail_password" name='mail_password'
                                                            placeholder='Enter mail password'
                                                            onChange={mailValidation.handleChange}
                                                            onBlur={mailValidation.handleBlur}
                                                            value={mailValidation.values.mail_password || ""}
                                                            invalid={
                                                                mailValidation.touched.mail_password && mailValidation.errors.mail_password ? true : false
                                                            }
                                                        />
                                                    </div>
                                                </Col>

                                                <Col lg={12}>
                                                    <div className="hstack gap-2 justify-content-end">
                                                        <button type="submit" className="btn btn-primary"  >{"Save"}</button>
                                                    </div>
                                                </Col>
                                            </Row>
                                        </Form>
                                    }

                                </div>
                            </SimpleBar>
                        </OffcanvasBody>
                    </Offcanvas>
                </Container>
            </div>
        </React.Fragment>
    );
};

export default Setting;